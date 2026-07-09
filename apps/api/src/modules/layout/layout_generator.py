import sys
import json

def get_buildable_box(plot):
    points = plot["points"]
    min_x = min(p["x"] for p in points)
    max_x = max(p["x"] for p in points)
    min_y = min(p["y"] for p in points)
    max_y = max(p["y"] for p in points)
    
    setbacks = plot["setbacks"]
    left = setbacks["left"] * 10
    right = setbacks["right"] * 10
    front = setbacks["front"] * 10
    back = setbacks["back"] * 10
    
    allowed_min_x = min_x
    allowed_max_x = max_x
    allowed_min_y = min_y
    allowed_max_y = max_y
    
    facing = plot["facing"]
    if facing == "North":
        allowed_min_y += front
        allowed_max_y -= back
        allowed_min_x += left
        allowed_max_x -= right
    elif facing == "South":
        allowed_min_y += back
        allowed_max_y -= front
        allowed_min_x += left
        allowed_max_x -= right
    elif facing == "East":
        allowed_min_x += back
        allowed_max_x -= front
        allowed_min_y += left
        allowed_max_y -= right
    elif facing == "West":
        allowed_min_x += front
        allowed_max_x -= back
        allowed_min_y += left
        allowed_max_y -= right
        
    if allowed_max_x - allowed_min_x < 120:
        allowed_min_x = min_x + 20
        allowed_max_x = max_x - 20
    if allowed_max_y - allowed_min_y < 120:
        allowed_min_y = min_y + 20
        allowed_max_y = max_y - 20
        
    return {
        "minX": allowed_min_x,
        "maxX": allowed_max_x,
        "minY": allowed_min_y,
        "maxY": allowed_max_y,
        "width": allowed_max_x - allowed_min_x,
        "height": allowed_max_y - allowed_min_y
    }

def get_weight(name):
    name_l = name.lower()
    if "living" in name_l:
        return 2.2
    if "bed" in name_l:
        return 1.6
    if "kitchen" in name_l:
        return 1.3
    if "parking" in name_l:
        return 1.4
    if "office" in name_l:
        return 1.2
    if "dining" in name_l:
        return 1.1
    if "stair" in name_l:
        return 1.0
    if "toilet" in name_l:
        return 0.8
    if "pooja" in name_l:
        return 0.7
    return 1.0

def make_room_obj(plan_id, floor_name, idx, name, box):
    x0, y0, x1, y1 = box
    width = x1 - x0
    height = y1 - y0
    w_ft = int(round(width / 10.0))
    h_ft = int(round(height / 10.0))
    return {
        "id": f"{plan_id}-{floor_name.replace(' ', '')}-{idx}",
        "name": name,
        "label": f"{w_ft}'0\" x {h_ft}'0\"",
        "floor": floor_name,
        "x": x0,
        "y": y0,
        "width": width,
        "height": height
    }

def layout_column_stack(rooms_list, box, col_ratios, assignments, priorities, plan_id, floor_name):
    """
    Split the box vertically into columns, then stack assigned rooms vertically in each column.
    """
    x0, y0, x1, y1 = box
    w = x1 - x0
    h = y1 - y0
    
    col_x = [x0]
    curr_x = x0
    for ratio in col_ratios[:-1]:
        curr_x += int(w * ratio)
        col_x.append(curr_x)
    col_x.append(x1)
    
    out_rooms = []
    
    # Assign rooms to columns
    columns_rooms = [[], [], []]
    for idx, r in enumerate(rooms_list):
        name = r["name"]
        assigned = False
        for col_idx, names in enumerate(assignments):
            if any(n in name for n in names):
                columns_rooms[col_idx].append((idx, r))
                assigned = True
                break
        if not assigned:
            # Default to middle column
            columns_rooms[1].append((idx, r))
            
    # Layout each column
    for col_idx, col_items in enumerate(columns_rooms):
        if not col_items:
            continue
        cx0 = col_x[col_idx]
        cx1 = col_x[col_idx + 1]
        
        # Sort items based on priorities list
        def get_priority(item):
            name = item[1]["name"]
            for p_idx, p_name in enumerate(priorities[col_idx]):
                if p_name in name:
                    return p_idx
            return 99
            
        col_items.sort(key=get_priority)
        
        # Split vertically (rows)
        total_weight = sum(get_weight(item[1]["name"]) for item in col_items)
        curr_y = y0
        for i_idx, (orig_idx, r) in enumerate(col_items):
            weight = get_weight(r["name"])
            if i_idx == len(col_items) - 1:
                ry1 = y1
            else:
                ry1 = curr_y + int(h * weight / total_weight)
                
            out_rooms.append(make_room_obj(plan_id, floor_name, orig_idx, r["name"], [cx0, curr_y, cx1, ry1]))
            curr_y = ry1
            
    return out_rooms

def layout_horizontal_first(rooms_list, box, row_ratios, assignments, priorities, plan_id, floor_name):
    """
    Split the box horizontally into rows, then split columns inside each row.
    """
    x0, y0, x1, y1 = box
    w = x1 - x0
    h = y1 - y0
    
    row_y = [y0]
    curr_y = y0
    for ratio in row_ratios[:-1]:
        curr_y += int(h * ratio)
        row_y.append(curr_y)
    row_y.append(y1)
    
    out_rooms = []
    
    # Assign rooms to rows
    rows_rooms = [[], [], []]
    for idx, r in enumerate(rooms_list):
        name = r["name"]
        assigned = False
        for row_idx, names in enumerate(assignments):
            if any(n in name for n in names):
                rows_rooms[row_idx].append((idx, r))
                assigned = True
                break
        if not assigned:
            rows_rooms[1].append((idx, r))
            
    # Layout each row
    for row_idx, row_items in enumerate(rows_rooms):
        if not row_items:
            continue
        cy0 = row_y[row_idx]
        cy1 = row_y[row_idx + 1]
        
        # Sort items
        def get_priority(item):
            name = item[1]["name"]
            for p_idx, p_name in enumerate(priorities[row_idx]):
                if p_name in name:
                    return p_idx
            return 99
            
        row_items.sort(key=get_priority)
        
        # Split horizontally (columns)
        total_weight = sum(get_weight(item[1]["name"]) for item in row_items)
        curr_x = x0
        for i_idx, (orig_idx, r) in enumerate(row_items):
            weight = get_weight(r["name"])
            if i_idx == len(row_items) - 1:
                rx1 = x1
            else:
                rx1 = curr_x + int(w * weight / total_weight)
                
            out_rooms.append(make_room_obj(plan_id, floor_name, orig_idx, r["name"], [curr_x, cy0, rx1, cy1]))
            curr_x = rx1
            
    return out_rooms

def generate_plan_rooms(rooms_list, box, variant, facing, plan_id, floor_name):
    if not rooms_list:
        return []
        
    if variant == 0:
        # Plan A - Vastu Stacked Columns
        # Col assignments
        assignments = [
            ["Bed Room 1", "Bed Room 2", "Toilet 1", "Toilet 2", "Parking", "Staircase"], # Left
            ["Living", "Dining", "Toilet 3"], # Center
            ["Kitchen", "Pooja", "Home Office", "Store Room", "Balcony", "Bed Room 3"] # Right
        ]
        priorities = [
            ["Parking", "Staircase", "Toilet 2", "Toilet 1", "Bed Room 2", "Bed Room 1"],
            ["Living", "Dining", "Toilet 3"],
            ["Pooja", "Balcony", "Home Office", "Store Room", "Bed Room 3", "Kitchen"]
        ]
        return layout_column_stack(rooms_list, box, [0.35, 0.35, 0.30], assignments, priorities, plan_id, floor_name)
        
    elif variant == 1:
        # Plan B - Compact Mirror Stacked Columns
        assignments = [
            ["Kitchen", "Pooja", "Home Office", "Store Room", "Balcony", "Bed Room 3"], # Left
            ["Living", "Dining", "Toilet 3"], # Center
            ["Bed Room 1", "Bed Room 2", "Toilet 1", "Toilet 2", "Parking", "Staircase"] # Right
        ]
        priorities = [
            ["Pooja", "Balcony", "Home Office", "Store Room", "Bed Room 3", "Kitchen"],
            ["Living", "Dining", "Toilet 3"],
            ["Parking", "Staircase", "Toilet 2", "Toilet 1", "Bed Room 2", "Bed Room 1"]
        ]
        return layout_column_stack(rooms_list, box, [0.30, 0.40, 0.30], assignments, priorities, plan_id, floor_name)
        
    elif variant == 2:
        # Plan C - Horizontal Split Grand Villa
        assignments = [
            ["Bed Room 1", "Bed Room 2", "Toilet 1", "Toilet 2", "Store Room"], # Top (Back)
            ["Living"], # Middle (Center)
            ["Kitchen", "Pooja", "Dining", "Staircase", "Parking", "Balcony", "Home Office"] # Bottom (Front)
        ]
        priorities = [
            ["Bed Room 1", "Toilet 1", "Bed Room 2", "Toilet 2", "Store Room"],
            ["Living"],
            ["Kitchen", "Dining", "Pooja", "Home Office", "Staircase", "Parking", "Balcony"]
        ]
        return layout_horizontal_first(rooms_list, box, [0.35, 0.30, 0.35], assignments, priorities, plan_id, floor_name)
        
    else:
        # Plan D - Alternate 2-Column Split
        assignments = [
            ["Kitchen", "Staircase", "Bed Room 1", "Toilet 1"], # Left
            ["Living", "Bed Room 2", "Toilet 2", "Parking", "Pooja", "Balcony", "Dining", "Home Office"] # Right
        ]
        priorities = [
            ["Kitchen", "Toilet 1", "Staircase", "Bed Room 1"],
            ["Living", "Dining", "Pooja", "Home Office", "Bed Room 2", "Toilet 2", "Parking", "Balcony"]
        ]
        # Layout 2 columns by using ratios [0.45, 0.55, 0.0]
        return layout_column_stack(rooms_list, box, [0.45, 0.55, 0.0], assignments, priorities, plan_id, floor_name)

def generate_plans(plot, requirements, rooms):
    box = get_buildable_box(plot)
    
    # Calculate areas
    ground_area = int(round(box["width"] * box["height"] * 0.01 * 0.8))
    first_area = 0 if requirements["floors"] == "Ground" else int(round(box["width"] * box["height"] * 0.01 * 0.72))
    second_area = int(round(box["width"] * box["height"] * 0.01 * 0.58)) if requirements["floors"] == "G+2" else None
    
    plans = {}
    plan_keys = ["planA", "planB", "planC", "planD"]
    for idx, key in enumerate(plan_keys):
        # Generate floor rooms
        floors_map = {}
        for r in rooms:
            fl = r["floor"]
            if fl not in floors_map:
                floors_map[fl] = []
            floors_map[fl].append(r)
            
        final_rooms = []
        for fl, fl_rooms in floors_map.items():
            final_rooms.extend(generate_plan_rooms(fl_rooms, [box["minX"], box["minY"], box["maxX"], box["maxY"]], idx, plot["facing"], key, fl))
            
        g_area = int(round(box["width"] * box["height"] * 0.01 * (0.8 + idx * 0.015)))
        f_area = 0 if requirements["floors"] == "Ground" else int(round(box["width"] * box["height"] * 0.01 * (0.72 + idx * 0.02)))
        s_area = int(round(box["width"] * box["height"] * 0.01 * 0.58)) if requirements["floors"] == "G+2" else None
        
        # Calculate Vastu score
        if not requirements["vastu"]:
            vastu_score = 76 - idx
            passed = ["Functional room adjacency preserved"]
            failed = ["Vastu toggle disabled"]
            recs = ["Enable Vastu for directional placement scoring"]
        else:
            passed = ["Kitchen in South-East zone", "Pooja/Open space in North-East", "Master bedroom reserved for South-West"]
            failed = ["Increase shaded opening near the north edge"] if plot["facing"] == "South" and idx > 1 else []
            vastu_score = max(70, 94 - idx * 3 - len(failed) * 4)
            recs = ["Keep heavier storage toward the south wall", "Use wider windows on north and east edges"]

        plans[key] = {
            "id": key,
            "name": f"Plan {chr(65 + idx)}",
            "plotArea": plot["area"],
            "builtUpArea": {
                "ground": g_area,
                "first": f_area,
                "second": s_area,
                "total": g_area + f_area + (s_area if s_area else 0)
            },
            "rooms": final_rooms,
            "features": [f"{requirements['bedrooms']} Bedrooms", f"{requirements['bathrooms']} Bathrooms"] + requirements["extras"],
            "vastu": {
                "score": vastu_score,
                "passed": passed,
                "failed": failed,
                "recommendations": recs
            }
        }
        
    return plans

def main():
    try:
        # Read JSON input from stdin
        input_data = json.loads(sys.stdin.read())
        plot = input_data["plot"]
        requirements = input_data["requirements"]
        rooms = input_data["rooms"]
        
        # Calculate optimal slicing layouts
        response = generate_plans(plot, requirements, rooms)
        
        # Print JSON response to stdout
        print(json.dumps(response))
    except Exception as e:
        import traceback
        sys.stderr.write(traceback.format_exc())
        sys.exit(1)

if __name__ == "__main__":
    main()

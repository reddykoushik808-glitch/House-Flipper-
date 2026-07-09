# PlanMyHome - Custom House Planner

PlanMyHome is a session-based custom house floor-plan planner and layout engine. It enables users to draw custom plots, specify setback lines, state floor/room requirements, and generate aligned, Vastu-compliant layouts.

---

## 🚀 Key Features

* **Interactive Plot Designer**: Grid-snapping canvas built with React Konva that supports custom polygon outlines, vertex insertion, and node deletion (double-click).
* **Buildable Envelope Calculations**: Real-time setback calculations displayed dynamically as you adjust margins.
* **BSP Layout Engine (Python-powered)**: Uses a binary slicing tree (BSP) algorithm in Python to split the buildable box proportionally, ensuring rooms share walls with **zero overlaps and zero gaps**.
* **Vastu Compliance Check**: Evaluates room placements (Master Bed in SW, Kitchen in SE, Pooja in NE) and generates score-based guidelines.
* **Staircase Generators**: Automatically structures staircases with dynamic tread rendering on multi-floor plans (`G+1` and `G+2`).
* **Vector Exports**: High-fidelity vector plans exportable to:
  * **PDF**: Scaled multi-page vector blueprint layout with summary tables and Vastu reports.
  * **PNG**: Side-by-side high-resolution floor plans.
  * **DXF**: CAD-ready drawings organized across individual layers (`PLOT_BOUNDARY`, `SETBACKS`, `ROOMS`, and `ROOM_LABELS`).

---

## 🛠️ Tech Stack

* **Frontend**: Next.js 15, TailwindCSS, React Konva, Lucide icons.
* **Backend**: NestJS (TypeScript), Python 3 (Heuristic model for layout generation), PDFKit (Vector PDF rendering), Sharp (SVG to PNG rasterization).

---

## 📦 Getting Started

### Prerequisites

* Node.js (v18+)
* Python (v3.10+)

### Running Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/reddykoushik808-glitch/House-Flipper-.git
   cd House-Flipper-
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the application** (runs both frontend and backend concurrently):
   ```bash
   npm run dev
   ```

* **Frontend**: [http://localhost:3000](http://localhost:3000)
* **Backend**: [http://localhost:4000](http://localhost:4000)

---

## 📄 License

This project is licensed under the MIT License.

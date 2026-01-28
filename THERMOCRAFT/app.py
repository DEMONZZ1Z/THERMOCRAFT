from flask import Flask, render_template, request, jsonify
import numpy as np

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/simulate", methods=["POST"])
def simulate():
    data = request.get_json()

    outdoor = float(data["outdoor"])
    base_occupancy = int(data["occupancy"])

    time = list(range(0, 60))
    indoor_temp = 30.0
    hvac = 3.0

    temps = []
    hvac_levels = []
    energy = 0
    occupancy_pred = []

    for t in time:
        # 🔮 OCCUPANCY PREDICTION
        if t < 15:
            occ = base_occupancy * (0.6 + 0.02 * t)
        elif t < 45:
            occ = base_occupancy * 1.1
        else:
            occ = base_occupancy * (1.1 - 0.02 * (t - 45))

        occ = max(5, int(occ))
        occupancy_pred.append(occ)

        # 🤖 AUTO HVAC CONTROL
        if indoor_temp > 26:
            hvac = min(hvac + 0.5, 10)
        elif indoor_temp < 22:
            hvac = max(hvac - 0.5, 0)
        else:
            hvac = max(hvac - 0.2, 1)

        # 🌡️ THERMAL MODEL
        indoor_temp += 0.05 * (outdoor - indoor_temp)
        indoor_temp += 0.02 * occ
        indoor_temp -= 0.12 * hvac

        energy += hvac

        temps.append(round(indoor_temp, 2))
        hvac_levels.append(round(hvac, 2))

    return jsonify({
        "time": time,
        "temp": temps,
        "hvac": hvac_levels,
        "energy": round(energy, 2),
        "occupancy": occupancy_pred
    })


if __name__ == "__main__":
    app.run()

# Bernoulli Interactive (Streamlit)

1D steady incompressible Bernoulli demo with interactive sliders.

## Run

```bash
cd bernoulli-interactive
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

## Model (textbook)

We assume steady, inviscid, incompressible flow along a streamline:

p(x) + 1/2 ρ v(x)^2 + ρ g z(x) = const

Given volumetric flow rate Q and cross-sectional area A(x):

v(x) = Q / A(x)

Then

p(x) = p1 + 1/2 ρ (v1^2 - v(x)^2) + ρ g (z1 - z(x))

(Optionally: add head loss later.)

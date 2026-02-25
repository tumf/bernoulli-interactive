from __future__ import annotations

import numpy as np
import plotly.graph_objects as go
import streamlit as st

st.set_page_config(page_title="Bernoulli Interactive", layout="wide")

st.title("ベルヌーイの定理 Interactive（1D・定常・非圧縮・非粘性）")

with st.sidebar:
    st.header("パラメータ")
    rho = st.number_input("密度 ρ [kg/m³]", value=1000.0, min_value=0.1, step=10.0)
    g = st.number_input("重力加速度 g [m/s²]", value=9.80665, min_value=0.0, step=0.1)

    Q = st.number_input("流量 Q [m³/s]", value=0.02, min_value=0.0, step=0.005, format="%.6f")

    p1 = st.number_input("入口圧 p₁ [Pa]", value=101325.0, step=100.0)
    z1 = st.number_input("入口高さ z₁ [m]", value=0.0, step=0.1)
    A1 = st.number_input("入口断面積 A₁ [m²]", value=0.01, min_value=1e-6, step=0.001, format="%.6f")

    st.divider()
    st.subheader("形状（A(x), z(x)）")
    nx = st.slider("離散点数", min_value=50, max_value=600, value=200, step=10)

    # Area profile
    A_min = st.number_input("最小断面積 A_min [m²]", value=0.004, min_value=1e-6, step=0.0005, format="%.6f")
    throat_center = st.slider("絞り中心 (0..1)", min_value=0.0, max_value=1.0, value=0.5, step=0.01)
    throat_width = st.slider("絞り幅 (0..1)", min_value=0.02, max_value=0.8, value=0.25, step=0.01)

    # Height profile
    z_amp = st.number_input("高さ振幅 z_amp [m]", value=0.5, step=0.1)
    z_slope = st.number_input("高さの全体傾き z_slope [m] (出口-入口)", value=0.0, step=0.1)

    st.divider()
    show_terms = st.checkbox("エネルギー各項も表示", value=True)

# Domain
x = np.linspace(0.0, 1.0, nx)

# Smooth throat: Gaussian dip from A1 toward A_min
sigma = max(throat_width, 1e-3) / 2.355  # FWHM->sigma-ish
A = A1 - (A1 - A_min) * np.exp(-0.5 * ((x - throat_center) / sigma) ** 2)
A = np.clip(A, 1e-9, None)

# Height profile: linear slope + sinusoid
z = z1 + z_slope * x + z_amp * np.sin(2 * np.pi * x)

# Velocity
v = np.zeros_like(x)
if Q > 0:
    v = Q / A

v1 = Q / A1 if Q > 0 else 0.0

# Pressure by Bernoulli
p = p1 + 0.5 * rho * (v1**2 - v**2) + rho * g * (z1 - z)

# Terms
dyn = 0.5 * rho * v**2
pot = rho * g * z
E = p + dyn + pot

# Plots
col1, col2 = st.columns([1.4, 1.0])

with col1:
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=x, y=p, name="p(x) [Pa]"))
    fig.update_layout(
        title="圧力 p(x)",
        xaxis_title="x (正規化)",
        yaxis_title="Pa",
        height=420,
        margin=dict(l=40, r=20, t=50, b=40),
    )
    st.plotly_chart(fig, use_container_width=True)

    fig2 = go.Figure()
    fig2.add_trace(go.Scatter(x=x, y=v, name="v(x) [m/s]"))
    fig2.update_layout(
        title="流速 v(x)",
        xaxis_title="x (正規化)",
        yaxis_title="m/s",
        height=420,
        margin=dict(l=40, r=20, t=50, b=40),
    )
    st.plotly_chart(fig2, use_container_width=True)

with col2:
    fig3 = go.Figure()
    fig3.add_trace(go.Scatter(x=x, y=A, name="A(x) [m²]"))
    fig3.add_trace(go.Scatter(x=x, y=z, name="z(x) [m]", yaxis="y2"))
    fig3.update_layout(
        title="形状: 断面積 A(x) と 高さ z(x)",
        xaxis_title="x (正規化)",
        yaxis_title="A [m²]",
        yaxis2=dict(title="z [m]", overlaying="y", side="right"),
        height=420,
        margin=dict(l=40, r=40, t=50, b=40),
        legend=dict(orientation="h"),
    )
    st.plotly_chart(fig3, use_container_width=True)

    if show_terms:
        fig4 = go.Figure()
        fig4.add_trace(go.Scatter(x=x, y=p, name="p"))
        fig4.add_trace(go.Scatter(x=x, y=dyn, name="1/2 ρ v²"))
        fig4.add_trace(go.Scatter(x=x, y=pot, name="ρ g z"))
        fig4.add_trace(go.Scatter(x=x, y=E, name="合計 (定数のはず)", line=dict(dash="dash")))
        fig4.update_layout(
            title="ベルヌーイ: 項の内訳 (p + 1/2 ρ v² + ρ g z)",
            xaxis_title="x (正規化)",
            yaxis_title="(単位混在) Pa相当",
            height=420,
            margin=dict(l=40, r=20, t=50, b=40),
        )
        st.plotly_chart(fig4, use_container_width=True)

st.caption(
    "注意: これは教科書モデル（定常・非圧縮・非粘性・流線上）。現実の配管では損失（摩擦・局所損失）で圧力が追加で落ちます。"
)

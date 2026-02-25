function linspace(a, b, n){
  const arr = new Array(n);
  const step = (b - a) / (n - 1);
  for(let i=0;i<n;i++) arr[i] = a + step*i;
  return arr;
}

function gaussian(x, mu, sigma){
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z);
}

function get(id){ return document.getElementById(id); }

const defaults = {
  rho: 1000.0,
  g: 9.80665,
  Q: 0.02,
  p1: 101325.0,
  z1: 0.0,
  A1: 0.01,
  nx: 200,
  Amin: 0.004,
  throat_center: 0.5,
  throat_width: 0.25,
  z_amp: 0.5,
  z_slope: 0.0,
  show_terms: true,
};

function readParams(){
  const nx = Number(get('nx').value);
  return {
    rho: Number(get('rho').value),
    g: Number(get('g').value),
    Q: Number(get('Q').value),
    p1: Number(get('p1').value),
    z1: Number(get('z1').value),
    A1: Number(get('A1').value),
    nx,
    Amin: Number(get('Amin').value),
    throat_center: Number(get('throat_center').value),
    throat_width: Number(get('throat_width').value),
    z_amp: Number(get('z_amp').value),
    z_slope: Number(get('z_slope').value),
    show_terms: Boolean(get('show_terms').checked),
  };
}

function updateLabels(){
  get('nx_val').textContent = get('nx').value;
  get('throat_center_val').textContent = Number(get('throat_center').value).toFixed(2);
  get('throat_width_val').textContent = Number(get('throat_width').value).toFixed(2);
}

function compute(params){
  const {rho,g,Q,p1,z1,A1,nx,Amin,throat_center,throat_width,z_amp,z_slope} = params;
  const x = linspace(0.0, 1.0, nx);

  // Smooth throat: gaussian dip
  const sigma = Math.max(throat_width, 1e-3) / 2.355;
  const A = x.map(xi => {
    const val = A1 - (A1 - Amin) * gaussian(xi, throat_center, sigma);
    return Math.max(val, 1e-9);
  });

  // Height profile
  const z = x.map(xi => z1 + z_slope * xi + z_amp * Math.sin(2*Math.PI*xi));

  // Velocity
  const v = x.map((_,i) => Q > 0 ? (Q / A[i]) : 0.0);
  const v1 = Q > 0 ? (Q / A1) : 0.0;

  // Pressure
  const p = x.map((_,i) => p1 + 0.5*rho*(v1*v1 - v[i]*v[i]) + rho*g*(z1 - z[i]));

  // Terms
  const dyn = v.map(vi => 0.5*rho*vi*vi);
  const pot = z.map(zi => rho*g*zi);
  const E = x.map((_,i) => p[i] + dyn[i] + pot[i]);

  return {x,A,z,v,p,dyn,pot,E};
}

function renderAll(){
  updateLabels();
  const p = readParams();
  const d = compute(p);

  Plotly.react('plot_p', [{x:d.x, y:d.p, name:'p(x) [Pa]', mode:'lines'}], {
    title:'圧力 p(x)',
    xaxis:{title:'x (正規化)'},
    yaxis:{title:'Pa'},
    margin:{l:50,r:20,t:50,b:40},
    height:360,
    paper_bgcolor:'rgba(0,0,0,0)',
    plot_bgcolor:'rgba(0,0,0,0)',
    font:{color:'#e9ecf6'}
  }, {displayModeBar:false});

  Plotly.react('plot_v', [{x:d.x, y:d.v, name:'v(x) [m/s]', mode:'lines'}], {
    title:'流速 v(x)',
    xaxis:{title:'x (正規化)'},
    yaxis:{title:'m/s'},
    margin:{l:50,r:20,t:50,b:40},
    height:360,
    paper_bgcolor:'rgba(0,0,0,0)',
    plot_bgcolor:'rgba(0,0,0,0)',
    font:{color:'#e9ecf6'}
  }, {displayModeBar:false});

  Plotly.react('plot_shape', [
    {x:d.x, y:d.A, name:'A(x) [m²]', mode:'lines', yaxis:'y1'},
    {x:d.x, y:d.z, name:'z(x) [m]', mode:'lines', yaxis:'y2'},
  ], {
    title:'形状: 断面積 A(x) と 高さ z(x)',
    xaxis:{title:'x (正規化)'},
    yaxis:{title:'A [m²]'},
    yaxis2:{title:'z [m]', overlaying:'y', side:'right'},
    margin:{l:50,r:50,t:50,b:40},
    height:360,
    legend:{orientation:'h'},
    paper_bgcolor:'rgba(0,0,0,0)',
    plot_bgcolor:'rgba(0,0,0,0)',
    font:{color:'#e9ecf6'}
  }, {displayModeBar:false});

  const termsDiv = document.getElementById('plot_terms');
  if(p.show_terms){
    termsDiv.style.display = 'block';
    Plotly.react('plot_terms', [
      {x:d.x, y:d.p, name:'p', mode:'lines'},
      {x:d.x, y:d.dyn, name:'1/2 ρ v²', mode:'lines'},
      {x:d.x, y:d.pot, name:'ρ g z', mode:'lines'},
      {x:d.x, y:d.E, name:'合計 (定数のはず)', mode:'lines', line:{dash:'dash'}},
    ], {
      title:'ベルヌーイ: 項の内訳 (p + 1/2 ρ v² + ρ g z)',
      xaxis:{title:'x (正規化)'},
      yaxis:{title:'Pa相当（単位混在）'},
      margin:{l:50,r:20,t:50,b:40},
      height:360,
      paper_bgcolor:'rgba(0,0,0,0)',
      plot_bgcolor:'rgba(0,0,0,0)',
      font:{color:'#e9ecf6'}
    }, {displayModeBar:false});
  } else {
    termsDiv.style.display = 'none';
  }
}

function reset(){
  get('rho').value = defaults.rho;
  get('g').value = defaults.g;
  get('Q').value = defaults.Q;
  get('p1').value = defaults.p1;
  get('z1').value = defaults.z1;
  get('A1').value = defaults.A1;
  get('nx').value = defaults.nx;
  get('Amin').value = defaults.Amin;
  get('throat_center').value = defaults.throat_center;
  get('throat_width').value = defaults.throat_width;
  get('z_amp').value = defaults.z_amp;
  get('z_slope').value = defaults.z_slope;
  get('show_terms').checked = defaults.show_terms;
  renderAll();
}

function renderEquations(){
  if(!window.renderMathInElement) return;
  document.querySelectorAll('.eq').forEach(el => {
    const s = el.getAttribute('data-eq');
    el.textContent = s;
  });
  renderMathInElement(document.body, {
    delimiters: [
      {left: '$$', right: '$$', display: true},
      {left: '$', right: '$', display: false},
    ],
    throwOnError: false,
  });
}

function hookInputs(){
  const ids = ['rho','g','Q','p1','z1','A1','nx','Amin','throat_center','throat_width','z_amp','z_slope','show_terms'];
  ids.forEach(id => {
    get(id).addEventListener('input', () => {
      renderAll();
    });
    get(id).addEventListener('change', () => {
      renderAll();
    });
  });
  get('reset').addEventListener('click', reset);
}

window.addEventListener('DOMContentLoaded', () => {
  hookInputs();
  renderAll();
  // Wait for KaTeX auto-render to be available.
  setTimeout(renderEquations, 50);
});

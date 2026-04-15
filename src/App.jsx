import { useState, useEffect } from 'react';
import { initialNodes, initialEdges, MAP_CENTER } from './data';
import { findPath, kruskalMST, primMST } from './graphLogic';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import { 
  LayoutDashboard, 
  Map, 
  Navigation, 
  AlertTriangle,
  Hospital,
  Tent,
  Home,
  ShieldAlert,
  Route,
  Ruler,
  Network
} from 'lucide-react';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'map-live', 'map-path', 'map-sim'
  
  // Graph State
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  
  // Dijkstra State
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  
  // Unified Routing Result (consumed by map visualizer)
  const [pathResult, setPathResult] = useState(null);

  // MST State
  const [algoMode, setAlgoMode] = useState('kruskal'); // 'prim', 'kruskal'
  
  // Road Block State
  const [blockSource, setBlockSource] = useState('');
  const [blockDest, setBlockDest] = useState('');

  // Handle Dijkstra specifically
  const handleDijkstraPath = (e) => {
    e?.preventDefault();
    if (!source || !destination || source === destination) return;
    
    const result = findPath(edges, parseInt(source), parseInt(destination), 'shortest');
    setPathResult({...result, type: 'dijkstra'});
    highlightEdgesLocally(result.edges);
  };

  // Handle MST specifically
  const handleMST = (e) => {
    e?.preventDefault();
    
    let result = null;
    if (algoMode === 'kruskal') {
      result = kruskalMST(edges, nodes);
    } else if (algoMode === 'prim') {
      result = primMST(edges, nodes);
    }
    
    if (result) {
      result.path = result.edges; // For UI mapping consistency
      setPathResult({...result, type: 'mst'});
      highlightEdgesLocally(result.edges);
    }
  };

  const highlightEdgesLocally = (resultEdges) => {
    const pathEdgeIds = resultEdges.map(e => e.id);
    setEdges(prev => prev.map(edge => ({
      ...edge,
      highlighted: pathEdgeIds.includes(edge.id)
    })));
  };

  // Re-run pathfinding if blocked edges change
  useEffect(() => {
    if (pathResult) {
      if (currentView === 'map-path' && source && destination) {
        handleDijkstraPath();
      } else if (currentView === 'map-mst') {
        handleMST();
      }
    }
  }, [edges]);

  // Clean UI mapping if we swap tabs
  useEffect(() => {
    setPathResult(null);
    setEdges(prev => prev.map(edge => ({ ...edge, highlighted: false })));
  }, [currentView]);

  const handleToggleBlock = (e) => {
    e.preventDefault();
    if (!blockSource || !blockDest || blockSource === blockDest) return;

    // Check if edge exists BEFORE state update to avoid React StrictMode crashes with alerts
    const sourceInt = parseInt(blockSource);
    const destInt = parseInt(blockDest);
    
    const edgeExists = edges.some(edge => 
      (edge.from === sourceInt && edge.to === destInt) ||
      (edge.from === destInt && edge.to === sourceInt)
    );

    if (!edgeExists) {
      alert("No direct mapped road exists between these locations!");
      return;
    }

    setEdges(prev => prev.map(edge => {
      if ((edge.from === sourceInt && edge.to === destInt) ||
          (edge.from === destInt && edge.to === sourceInt)) {
        return { ...edge, blocked: !edge.blocked, highlighted: false };
      }
      return { ...edge, highlighted: false }; // Clear highlights network-wide
    }));

    // Reset path if a road was altered
    setPathResult(null);
  };

  // Handle Distance Calc
  const handleCalculateDistance = (e) => {
    e.preventDefault();
    if (!distSource || !distDest || distSource === distDest) return;
    const result = findPath(edges, parseInt(distSource), parseInt(distDest), 'shortest');
    if(result.path.length > 0) {
      setDistResult(result.totalCost);
    } else {
      setDistResult('Unreachable');
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>ResQ<span style={{ color: 'var(--primary)' }}>Sync</span></h1>
          <p>Disaster Relief</p>
        </div>

        <nav className="nav-links">
          <div 
            className={`nav-item ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </div>
          <div 
            className={`nav-item ${currentView === 'map-live' ? 'active' : ''}`}
            onClick={() => setCurrentView('map-live')}
          >
            <Map size={20} />
            <span>Live Tracking</span>
          </div>
          <div 
            className={`nav-item ${currentView === 'map-path' ? 'active' : ''}`}
            onClick={() => setCurrentView('map-path')}
          >
            <Route size={20} />
            <span>Routing Protocol</span>
          </div>
          <div 
            className={`nav-item ${currentView === 'map-mst' ? 'active' : ''}`}
            onClick={() => setCurrentView('map-mst')}
          >
            <Network size={20} />
            <span>Spanning Backbone (MST)</span>
          </div>
          <div 
            className={`nav-item ${currentView === 'map-sim' ? 'active' : ''}`}
            onClick={() => setCurrentView('map-sim')}
          >
            <AlertTriangle size={20} />
            <span>Disaster Tools</span>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* DASHBOARD VIEW */}
        <div className={`view-container ${currentView === 'dashboard' ? 'active' : ''}`}>
          
          <div className="hero-banner fade-in">
            <h1>NDRF Disaster Relief System</h1>
            <p>Live disaster tracking, logistics routing, and resource management for the region.</p>
          </div>

          <div className="dashboard-header fade-in" style={{ animationDelay: '0.1s' }}>
            <h2>Situation Overview</h2>
            <p>Live status of available locations and resources</p>
          </div>

          <div className="stats-grid fade-in" style={{ animationDelay: '0.1s' }}>
            <div className="stat-card glass-panel">
              <div className="stat-icon orange"><Home /></div>
              <div className="stat-details">
                <h3>{nodes.filter(n => n.group === 'village').length}</h3>
                <p>Villages Registered</p>
              </div>
            </div>
            
            <div className="stat-card glass-panel">
              <div className="stat-icon red" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}><Hospital /></div>
              <div className="stat-details">
                <h3>{nodes.filter(n => n.group === 'hospital').length}</h3>
                <p>Active Hospitals</p>
              </div>
            </div>

            <div className="stat-card glass-panel">
              <div className="stat-icon blue"><Tent /></div>
              <div className="stat-details">
                <h3>{nodes.filter(n => n.group === 'shelter').length}</h3>
                <p>Shelter Camps</p>
              </div>
            </div>
          </div>

        </div>

        {/* MAIN MAPPING VEIW - Rendered for all map-* states to preserve instance */}
        <div className={`view-container map-view-wrapper ${currentView.startsWith('map') ? 'active' : ''}`}>
          
          <div className="map-container fade-in">
            <MapContainer center={MAP_CENTER} zoom={12} scrollWheelZoom={true} attributionControl={false}>
              
              {/* Dark mode Map tile layer */}
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />

              {/* Render Nodes as Markers */}
              {nodes.map(node => (
                <Marker key={node.id} position={node.position}>
                  <Popup>
                    <strong>{node.label}</strong><br />
                    <span style={{ fontSize: '0.8rem', color: '#666' }}>{node.title}</span><br />
                    <span>Coordinates: {node.position[0]}, {node.position[1]}</span>
                  </Popup>
                </Marker>
              ))}

              {/* Render Base Edges as light polylines (only visually present to show valid roads) */}
              {edges.filter(e => !e.highlighted && !e.blocked).map(edge => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                return (
                  <Polyline 
                    key={edge.id}
                    positions={[fromNode.position, toNode.position]} 
                    color="#4b5563"
                    weight={2}
                    opacity={0.6}
                    dashArray="5, 10"
                  />
                );
              })}

              {/* Render Highlighted Path */}
              {edges.filter(e => e.highlighted).map(edge => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                return (
                  <Polyline 
                    key={edge.id}
                    positions={[fromNode.position, toNode.position]} 
                    color="#0ea5e9"
                    weight={4}
                    opacity={1}
                  />
                );
              })}

              {/* Render Blocked Paths */}
              {edges.filter(e => e.blocked).map(edge => {
                const fromNode = nodes.find(n => n.id === edge.from);
                const toNode = nodes.find(n => n.id === edge.to);
                return (
                  <Polyline 
                    key={edge.id}
                    positions={[fromNode.position, toNode.position]} 
                    color="#ef4444"
                    weight={3}
                    opacity={0.9}
                  />
                );
              })}

            </MapContainer>
          </div>

          {/* Right Panel - Conditional based on exact tab */}
          {currentView !== 'map-live' && (
            <div className="side-panel fade-in">
              
              {currentView === 'map-path' && (
                <div className="panel-section">
                  <div className="panel-title"><Navigation size={18} /> Point-to-Point Routing</div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Utilizes Dijkstra's logic to plot the exact shortest vector between two assets.</p>
                  
                  <form onSubmit={handleDijkstraPath} className="form-group" style={{ gap: '1rem', marginTop: '1rem' }}>
                    <div className="form-group">
                      <label>Origin Node</label>
                      <select 
                        className="form-control" 
                        value={source} 
                        onChange={e => setSource(e.target.value)}
                      >
                        <option value="">Select Origin...</option>
                        {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Destination</label>
                      <select 
                        className="form-control" 
                        value={destination} 
                        onChange={e => setDestination(e.target.value)}
                      >
                        <option value="">Select Destination...</option>
                        {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                      </select>
                    </div>

                    <button type="submit" className="btn w-full">
                      Compute Accurate Route
                    </button>
                  </form>

                  {pathResult && pathResult.type === 'dijkstra' && (
                    <div className="info-box fade-in mt-4">
                      <div className="info-row">
                        <span className="info-label">Status</span>
                        <span className="info-value" style={{ color: pathResult.path.length > 0 ? '#06b6d4' : 'var(--accent-danger)' }}>
                          {pathResult.path.length > 0 ? 'Route Confirmed' : 'No Valid Route'}
                        </span>
                      </div>
                      {pathResult.path.length > 0 && (
                        <>
                          <div className="info-row">
                            <span className="info-label">Geographic Distance</span>
                            <span className="info-value">{pathResult.totalCost} km</span>
                          </div>
                          
                          <div className="mt-2" style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            <strong>Route Iteration:</strong> {pathResult.path.map(id => nodes.find(n => n.id == id)?.label).join(' → ')}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {currentView === 'map-mst' && (
                <div className="panel-section">
                  <div className="panel-title"><Network size={18} /> Network Backbone Generation</div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dynamically weaves the Minimum Spanning Tree mathematically required to bridge the entire city infrastructure.</p>
                  
                  <form onSubmit={handleMST} className="form-group" style={{ gap: '1rem', marginTop: '1rem' }}>
                    <div className="form-group">
                      <label>Algorithm Variant</label>
                      <select 
                        className="form-control" 
                        value={algoMode} 
                        onChange={e => {
                          setAlgoMode(e.target.value);
                          setPathResult(null);
                          setEdges(prev => prev.map(edge => ({ ...edge, highlighted: false })));
                        }}
                      >
                        <option value="kruskal">Kruskal's Algorithm (Distance Sort)</option>
                        <option value="prim">Prim's Algorithm (Priority Queue)</option>
                      </select>
                    </div>

                    <button type="submit" className="btn w-full">
                      Generate Network Web
                    </button>
                  </form>

                  {pathResult && pathResult.type === 'mst' && (
                    <div className="info-box fade-in mt-4">
                      <div className="info-row">
                        <span className="info-label">Status</span>
                        <span className="info-value" style={{ color: '#06b6d4' }}>
                          Spanning Tree Deployed
                        </span>
                      </div>
                      <div className="info-row">
                        <span className="info-label">Total Material Cost</span>
                        <span className="info-value">{pathResult.totalCost} km</span>
                      </div>
                      
                      <div className="mt-2" style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <strong>Backbone Established.</strong> Entire city node network successfully encapsulated using minimal logistical webbing.
                      </div>
                    </div>
                  )}
                </div>
              )}

          {currentView === 'map-sim' && (
            <>
              {/* Distance Calculator */}
              <div className="panel-section">
                <div className="panel-title"><Ruler size={18} /> Distance Query</div>
              
              <form onSubmit={handleCalculateDistance} className="form-group" style={{ gap: '0.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="form-group">
                    <select className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} value={distSource} onChange={e => setDistSource(e.target.value)}>
                      <option value="">Origin</option>
                      {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <select className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} value={distDest} onChange={e => setDistDest(e.target.value)}>
                      <option value="">Dest</option>
                      {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                    </select>
                  </div>
                </div>
                <button type="submit" className="btn btn-outline" style={{ marginTop: '0.25rem' }}>Check Route Distance</button>
              </form>
              
              {distResult !== null && (
                <div className="info-box fade-in" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                  <div className="info-row">
                    <span className="info-label">Geographical Distance</span>
                    <span className="info-value text-primary">{distResult} {distResult !== 'Unreachable' && 'km'}</span>
                  </div>
                </div>
              )}
            </div>

              {/* Block Simulator */}
              <div className="panel-section" style={{ marginTop: '2rem' }}>
                <div className="panel-title"><AlertTriangle size={18} /> Damage Simulator</div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trigger dynamic road damage to test resilient routing capabilities.</p>
                
                <form onSubmit={handleToggleBlock} className="form-group" style={{ gap: '0.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <div className="form-group">
                      <select className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} value={blockSource} onChange={e => setBlockSource(e.target.value)}>
                        <option value="">Node 1</option>
                        {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <select className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} value={blockDest} onChange={e => setBlockDest(e.target.value)}>
                        <option value="">Node 2</option>
                        {nodes.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-danger btn-outline">Toggle Route Blockade</button>
                </form>
              </div>
            </>
          )}

            </div>
          )}
        </div>

      </main>
    </div>
  );
}

export default App;

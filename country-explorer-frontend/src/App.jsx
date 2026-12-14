import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [region, setRegion] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();

    // Búsqueda por nombre
    if (searchTerm.trim().length > 0) {
      params.append('name', searchTerm.trim());
    }

    // Filtro por región
    if (region) {
      params.append('region', region);
    }

    // Ordenamiento (lo hace el backend)
    if (sort) {
      params.append('sort', sort);
    }

    const queryString = params.toString();
    const url = queryString
      ? `http://localhost:3000/countries?${queryString}`
      : 'http://localhost:3000/countries';

    console.log('URL que se llama:', url);

    fetch(url)
      .then((res) => res.json())
      .then((data) => setCountries(data))
      .catch((err) => console.error('Error fetching countries:', err));
  }, [searchTerm, region, sort]);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#020617', // fondo oscuro
        padding: '2rem',
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div style={{ width: '100%', maxWidth: '1200px', color: 'white' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Country Explorer</h1>
            <p
              style={{
                margin: 0,
                color: '#9ca3af',
                fontSize: '0.9rem',
              }}
            >
              Explora países, regiones y poblaciones en tiempo real.
            </p>
          </div>

          <p
            style={{
              margin: 0,
              color: '#9ca3af',
              fontSize: '0.85rem',
            }}
          >
            Mostrando <strong>{countries.length}</strong> países
          </p>
        </div>

        {/* Toolbar de filtros */}
        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            flexWrap: 'wrap',
            marginBottom: '1.5rem',
          }}
        >
          {/* Búsqueda por nombre */}
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '999px',
              border: '1px solid #4b5563',
              backgroundColor: '#020617',
              color: 'white',
              minWidth: '220px',
              flex: '1 1 220px',
            }}
          />

          {/* Filtro por región */}
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '999px',
              border: '1px solid #4b5563',
              backgroundColor: '#020617',
              color: 'white',
              minWidth: '180px',
              flex: '0 0 180px',
            }}
          >
            <option value="">Todas las regiones</option>
            <option value="Africa">Africa</option>
            <option value="Americas">Americas</option>
            <option value="Asia">Asia</option>
            <option value="Europe">Europe</option>
            <option value="Oceania">Oceania</option>
          </select>

          {/* Selector de orden */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '999px',
              border: '1px solid #4b5563',
              backgroundColor: '#020617',
              color: 'white',
              minWidth: '210px',
              flex: '0 0 210px',
            }}
          >
            <option value="">Sin orden</option>
            <option value="nameAsc">Nombre A-Z</option>
            <option value="nameDesc">Nombre Z-A</option>
            <option value="populationAsc">Población menor a mayor</option>
            <option value="populationDesc">Población mayor a menor</option>
          </select>
        </div>

        {/* Grid de países */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {countries.map((c) => (
            <div
              key={c.name}
              style={{
                backgroundColor: '#020617',
                borderRadius: '12px',
                padding: '1rem',
                boxShadow: '0 10px 25px rgba(0,0,0,0.45)',
                border: '1px solid #111827',
                transition:
                  'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow =
                  '0 18px 35px rgba(0,0,0,0.6)';
                e.currentTarget.style.borderColor = '#1d4ed8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow =
                  '0 10px 25px rgba(0,0,0,0.45)';
                e.currentTarget.style.borderColor = '#111827';
              }}
            >
              {c.flag ? (
                <img
                  src={c.flag}
                  alt={`Flag of ${c.name}`}
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    marginBottom: '0.75rem',
                    height: '140px',
                    objectFit: 'cover',
                  }}
                />
              ) : (
                <div
                  role="img"
                  aria-label={`No flag available for ${c.name}`}
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    marginBottom: '0.75rem',
                    height: '140px',
                    display: 'grid',
                    placeItems: 'center',
                    background: '#111827',
                    color: '#6b7280',
                    fontSize: '0.85rem',
                  }}
                >
                  No flag available
                </div>
              )}
              <h2
                style={{
                  fontSize: '1.05rem',
                  marginBottom: '0.4rem',
                  fontWeight: 600,
                }}
              >
                {c.name}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  color: '#9ca3af',
                }}
              >
                Capital:{' '}
                <span style={{ color: '#e5e7eb' }}>
                  {c.capital || 'N/A'}
                </span>
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  color: '#9ca3af',
                }}
              >
                Región:{' '}
                <span style={{ color: '#e5e7eb' }}>{c.region}</span>
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  color: '#9ca3af',
                }}
              >
                Población:{' '}
                <span style={{ color: '#e5e7eb' }}>
                  {c.population.toLocaleString()}
                </span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
import React from 'react';

function App() {
  return (
    <div style={{ 
      padding: '40px', 
      backgroundColor: '#1a1a2e', 
      minHeight: '100vh',
      color: 'white',
      fontFamily: 'Arial'
    }}>
      <h1 style={{ color: '#00f5ff' }}>🎉 React is Working!</h1>
      <p>If you see this message, React is rendering correctly.</p>
      <p>The white screen was caused by an error in the full app.</p>
      
      <div style={{ 
        marginTop: '30px', 
        padding: '20px', 
        backgroundColor: '#16213e',
        borderRadius: '8px'
      }}>
        <h2>Next Steps:</h2>
        <ol>
          <li>Take a screenshot showing this works</li>
          <li>Check browser console (F12) for any errors</li>
          <li>Let me know and I'll help restore the full app</li>
        </ol>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#0f3460', borderRadius: '8px' }}>
        <strong>Testing Checklist:</strong>
        <ul>
          <li>✅ HTML loaded</li>
          <li>✅ JavaScript executed</li>
          <li>✅ React rendered</li>
          <li>✅ Styles applied</li>
        </ul>
      </div>
    </div>
  );
}

export default App;

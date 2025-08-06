import React from 'react'
import { ScaleLoader } from "react-spinners";

function Spinner({ loading = true, color = "#2445b9", size = 100 }) {
  if (!loading) return null;
  
  return (
    <div className="d-flex justify-content-center align-items-center vh-100 vw-100" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      zIndex: 9999
    }}>
      <ScaleLoader
        style={{ display: 'block', margin: '0 auto' }}
        color={color}
        loading={loading}
        height={size}
        width={8}
        radius={10}
        speedMultiplier={2}
        aria-label="Loading Spinner"
        data-testid="loader"
      />
    </div>
  )
}

export default Spinner
import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";

const GAP = 0.75; // spacing between bars in a group
const GROUP = 2.2; // spacing between groups
const MAX_H = 4;

function Bar({ x, h, color, label, value }) {
  const ref = useRef();
  const [hover, setHover] = useState(false);
  // Bars grow smoothly to their target height
  useFrame((_, d) => {
    const m = ref.current;
    m.scale.y += (Math.max(h, 0.001) - m.scale.y) * Math.min(1, d * 4);
    m.position.y = m.scale.y / 2;
  });
  return (
    <group position={[x, 0, 0]}>
      <mesh
        ref={ref}
        onPointerOver={(e) => (e.stopPropagation(), setHover(true))}
        onPointerOut={() => setHover(false)}
      >
        <boxGeometry args={[0.6, 1, 0.6]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={hover ? 0.7 : 0.15} metalness={0.3} roughness={0.35} />
      </mesh>
      {hover && (
        <Html position={[0, h + 0.5, 0]} center style={{ pointerEvents: "none" }}>
          <div className="tip">{label}: {value}</div>
        </Html>
      )}
    </group>
  );
}

/**
 * data:   [{ name: "Brand", clicks: 10, conversions: 2 }]
 * series: [{ key: "clicks", name: "Clicks", color: "#22d3ee" }]
 */
export default function Chart3D({ data, series, max, format = (v) => v }) {
  const peak = max ?? Math.max(...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)), 1);
  const groupW = (series.length - 1) * GAP;
  const total = (data.length - 1) * GROUP;

  return (
    <div className="chart3d">
      <Canvas camera={{ position: [0, 5, Math.max(9, total * 0.9 + 6)], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 6]} intensity={1.4} />
        <pointLight position={[-6, 4, -4]} intensity={20} color="#e879f9" />
        <group position={[-total / 2, 0, 0]}>
          {data.map((d, i) => (
            <group key={d.name} position={[i * GROUP, 0, 0]}>
              {series.map((s, j) => {
                const v = Number(d[s.key]) || 0;
                return (
                  <Bar
                    key={s.key}
                    x={j * GAP - groupW / 2}
                    h={(v / peak) * MAX_H}
                    color={s.color}
                    label={s.name}
                    value={format(v)}
                  />
                );
              })}
              <Html position={[0, 0, 1.2]} center style={{ pointerEvents: "none" }}>
                <span className="axis-label">{d.name}</span>
              </Html>
            </group>
          ))}
        </group>
        <gridHelper args={[Math.max(total + 6, 10), 20, "#3b4470", "#1c2243"]} />
        <OrbitControls enableDamping maxPolarAngle={Math.PI / 2.05} minDistance={5} maxDistance={30} />
      </Canvas>
      <div className="legend">
        {series.map((s) => (
          <span key={s.key}><i style={{ background: s.color }} />{s.name}</span>
        ))}
        <small>Drag to rotate · scroll to zoom · hover a bar for its value</small>
      </div>
    </div>
  );
}

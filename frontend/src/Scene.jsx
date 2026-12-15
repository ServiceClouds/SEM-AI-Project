import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";

// Camera drifts gently toward the mouse for a parallax feel
function Rig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 1.5 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

const shapes = [
  { p: [6, 2, -4], c: "#4f46e5", g: <torusKnotGeometry args={[1, 0.28, 120, 16]} /> },
  { p: [-7, -2, -5], c: "#0891b2", g: <icosahedronGeometry args={[1.5, 1]} /> },
  { p: [-3, 3.5, -6], c: "#c026d3", g: <octahedronGeometry args={[1, 0]} /> },
  { p: [4, -3.5, -5], c: "#0891b2", g: <torusGeometry args={[0.9, 0.2, 16, 40]} /> }
];

export default function Scene() {
  return (
    <div className="scene">
      <Canvas camera={{ position: [0, 0, 8], fov: 55 }} eventSource={document.body} eventPrefix="client">
        {shapes.map((s, i) => (
          <Float key={i} speed={1 + i * 0.3} rotationIntensity={1.2} floatIntensity={2}>
            <mesh position={s.p}>
              {s.g}
              <meshBasicMaterial color={s.c} wireframe transparent opacity={0.35} />
            </mesh>
          </Float>
        ))}
        <Rig />
      </Canvas>
    </div>
  );
}

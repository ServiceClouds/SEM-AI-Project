import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";

const WHITE = "#f4f6ff";
const NAVY = "#0b1026";
const CYAN = "#22d3ee";

function Robot({ helper, tap }) {
  const all = useRef(), head = useRef(), armR = useRef(), armL = useRef();
  const eyes = useRef(), ring = useRef(), bulb = useRef(), dip = useRef(0);

  useFrame(({ pointer, clock }) => {
    const t = clock.elapsedTime;
    // robot floats; the click helper stays in front of the button and dips down to press it
    dip.current += ((tap ? -0.7 : 0) - dip.current) * 0.3;
    all.current.position.y = Math.sin(t * 1.6) * (helper ? 0.04 : 0.12) + dip.current;
    all.current.position.x = helper ? 0 : Math.sin(t * 0.7) * 0.35;
    all.current.rotation.y = helper ? 0 : Math.sin(t * 0.6) * 0.25;
    // head follows the mouse
    head.current.rotation.y += (pointer.x * 0.9 - head.current.rotation.y) * 0.08;
    head.current.rotation.x += (-pointer.y * 0.45 - head.current.rotation.x) * 0.08;
    // right arm waves, left arm sways
    const aim = tap ? 0.12 : helper ? 0.12 + Math.sin(t * 3) * 0.05 : 2.3 + Math.sin(t * 6) * 0.3;
    armR.current.rotation.z += (aim - armR.current.rotation.z) * 0.3;
    armL.current.rotation.z = -0.15 + Math.sin(t * 1.5) * 0.08;
    // blink every ~4 seconds
    eyes.current.scale.y = t % 4 > 3.85 ? 0.1 : 1;
    // glow pulses
    ring.current.scale.setScalar(1 + Math.sin(t * 2) * 0.1);
    bulb.current.material.emissiveIntensity = 1.2 + Math.sin(t * 6);
  });

  return (
    <>
      <group ref={all}>
        {/* body */}
        <RoundedBox args={[1.4, 1.5, 0.9]} radius={0.25} position={[0, -0.7, 0]}>
          <meshStandardMaterial color={WHITE} metalness={0.2} roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.7, 0.3, 0.1]} radius={0.08} position={[0, -0.6, 0.46]}>
          <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1} />
        </RoundedBox>

        {/* head */}
        <group ref={head} position={[0, 0.25, 0]}>
          <RoundedBox args={[1.3, 1, 0.95]} radius={0.3} position={[0, 0.5, 0]}>
            <meshStandardMaterial color={WHITE} metalness={0.2} roughness={0.35} />
          </RoundedBox>
          <RoundedBox args={[1.05, 0.55, 0.1]} radius={0.15} position={[0, 0.5, 0.48]}>
            <meshStandardMaterial color={NAVY} metalness={0.6} roughness={0.2} />
          </RoundedBox>
          <group ref={eyes} position={[0, 0.5, 0.56]}>
            {[-0.28, 0.28].map((x) => (
              <mesh key={x} position={[x, 0, 0]}>
                <sphereGeometry args={[0.1, 20, 20]} />
                <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2} />
              </mesh>
            ))}
          </group>
          {[-0.72, 0.72].map((x) => (
            <mesh key={x} position={[x, 0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.15, 24]} />
              <meshStandardMaterial color="#4f46e5" metalness={0.4} roughness={0.3} />
            </mesh>
          ))}
          {/* antenna */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 12]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          <mesh ref={bulb} position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="#f472b6" emissive="#f472b6" />
          </mesh>
        </group>

        {/* arms: pivot at the shoulder, arm hangs down from it */}
        <group ref={armR} position={[0.9, -0.1, 0]}>
          <RoundedBox args={[0.3, 0.9, 0.3]} radius={0.12} position={[0, -0.4, 0]}>
            <meshStandardMaterial color="#c7d2fe" metalness={0.3} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, -0.95, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#4f46e5" />
          </mesh>
        </group>
        <group ref={armL} position={[-0.9, -0.1, 0]}>
          <RoundedBox args={[0.3, 0.9, 0.3]} radius={0.12} position={[0, -0.4, 0]}>
            <meshStandardMaterial color="#c7d2fe" metalness={0.3} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, -0.95, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#4f46e5" />
          </mesh>
        </group>
      </group>

      {/* hover glow under the robot */}
      <mesh ref={ring} position={[0, -1.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.04, 12, 48]} />
        <meshBasicMaterial color={CYAN} />
      </mesh>
    </>
  );
}

export default function RobotCanvas({ helper = false, tap = false }) {
  return (
    <Canvas camera={{ position: [0, 0, 6.5], fov: 40 }} eventSource={document.body} eventPrefix="client">
      <ambientLight intensity={1} />
      <directionalLight position={[3, 5, 5]} intensity={2} />
      <pointLight position={[-4, 2, 3]} intensity={25} color="#c084fc" />
      <Robot helper={helper} tap={tap} />
    </Canvas>
  );
}

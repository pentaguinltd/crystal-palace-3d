import * as THREE from 'three';

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const RC = new THREE.Raycaster();
const NDC = new THREE.Vector2();
const HIT = new THREE.Vector3();

/**
 * Lightweight bridge between the DOM (drag & drop from the furniture library)
 * and the currently mounted WebGL camera.
 */
export const viewport = {
  camera: null as THREE.Camera | null,
  dom: null as HTMLElement | null,
  raycastFloor(clientX: number, clientY: number): [number, number] | null {
    if (!this.camera || !this.dom) return null;
    const rect = this.dom.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return null;
    NDC.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    RC.setFromCamera(NDC, this.camera);
    const hit = RC.ray.intersectPlane(FLOOR_PLANE, HIT);
    return hit ? [HIT.x, HIT.z] : null;
  },
};

export const FLOOR_PLANE_REF = FLOOR_PLANE;

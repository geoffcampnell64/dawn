# FK bake for the C4 turntable loops: per-frame world transforms of every visual mesh geom (turntable spin baked in).
import sys, mujoco, numpy as np
which, N = sys.argv[1], int(sys.argv[2]); out = sys.argv[3]
TAU = 2 * np.pi
if which == 'arm':
    m = mujoco.MjModel.from_xml_path(sys.argv[4]); base = np.zeros(m.nq)
    # ready pose: upper arm leaning 10 deg forward, forearm 10 deg above horizontal, tool pointing down-forward
    pose = np.array([0.0, 0.17, -0.17, 0.0, -0.95, 0.0])
    sway = [(0.10, 1, 0.0), (0.07, 1, 1.1), (0.10, 1, 2.3), (0.35, 1, 0.6), (0.22, 2, 1.7), (0.6, 1, 2.9)]   # (amp rad, cycles per loop, phase)
    def q(t):
        return pose + np.array([a * np.sin(TAU * c * t + p) for a, c, p in sway])
else:
    m = mujoco.MjModel.from_xml_path(sys.argv[4]); key = m.key('stand').qpos.copy()
    J = lambda n: m.jnt_qposadr[m.joint(n).id]
    d0 = mujoco.MjData(m); d0.qpos[:] = key; mujoco.mj_kinematics(m, d0)
    hip = d0.xpos[m.body('l_hip_aa_link').id] if 'l_hip_aa_link' in [m.body(i).name for i in range(m.nbody)] else None
    L = 0.79   # hip-roll axis to ankle-roll axis (stand pose, measured)
    def q(t):
        qq = key.copy(); s = 0.045 * np.sin(TAU * t)                     # pelvis sways 4.5 cm side to side, one cycle per loop
        phi = np.arcsin(s / L)
        qq[1] += s; qq[2] -= L * (1 - np.cos(phi))
        for side in 'lr':
            qq[J(f'{side}_hip_aa')] += -phi; qq[J(f'{side}_ankle_ie')] += phi
        qq[J('torso_roll')] += -0.6 * phi                                  # torso leans back over the loaded leg a little
        qq[J('neck_roll')] += 0.4 * phi; qq[J('neck_yaw')] += 0.12 * np.sin(TAU * t + 0.8)
        for side, sg in (('l', 1), ('r', -1)):
            qq[J(f'{side}_shoulder_fe')] += -0.12 + 0.05 * np.sin(TAU * t + (0 if sg > 0 else np.pi))
            qq[J(f'{side}_elbow_fe')] += -0.55 + 0.06 * np.sin(TAU * t + 0.5)
            qq[J(f'{side}_shoulder_aa')] += sg * 0.06 + 0.5 * phi
        return qq
d = mujoco.MjData(m)
vis = [g for g in range(m.ngeom) if m.geom_type[g] == mujoco.mjtGeom.mjGEOM_MESH and m.geom_group[g] == 1]
T = np.zeros((N, len(vis), 4, 4))
for f in range(N):
    t = f / N; d.qpos[:] = q(t) if which == 'hum' else 0; 
    if which == 'arm': d.qpos[:] = q(t)
    mujoco.mj_kinematics(m, d)
    a = TAU * f / N; Rz = np.array([[np.cos(a), -np.sin(a), 0], [np.sin(a), np.cos(a), 0], [0, 0, 1]])
    for k, g in enumerate(vis):
        M = np.eye(4); M[:3, :3] = Rz @ d.geom_xmat[g].reshape(3, 3); M[:3, 3] = Rz @ d.geom_xpos[g]; T[f, k] = M
    if f == 0 and which == 'hum':
        fz = [d.xpos[m.body(f'{s}_ankle_pd_link').id] if False else None for s in 'lr']
verts, faces, rgba = [], [], []
for g in vis:
    mi = m.geom_dataid[g]; a, n = m.mesh_vertadr[mi], m.mesh_vertnum[mi]; fa, fn = m.mesh_faceadr[mi], m.mesh_facenum[mi]
    verts.append(m.mesh_vert[a:a + n].copy()); faces.append(m.mesh_face[fa:fa + fn].copy()); rgba.append(m.geom_rgba[g].copy())
# lowest point over the loop (to sit the base on z=0) and foot drift check
zs = [min((T[f, k, :3, :3] @ verts[k].T).T[:, 2].min() + T[f, k, 2, 3] for k in range(len(vis))) for f in range(0, N, max(1, N // 8))]
print(which, len(vis), 'tris', sum(len(x) for x in faces), 'minz over loop', np.round(zs, 4))
np.savez_compressed(out, T=T, rgba=np.array(rgba), **{f'v{k}': verts[k] for k in range(len(vis))}, **{f'f{k}': faces[k] for k in range(len(vis))})

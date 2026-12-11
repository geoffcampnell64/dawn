# Amlodipine (a blood-pressure medicine on the WHO Essential Medicines List): 3D conformer with RDKit (ETKDG + MMFF),
# heavy atoms + polar H, written as motion/src/p3b/data/amlodipine.json for the spinning ball-and-stick in P3B Meds.
import json
from rdkit import Chem
from rdkit.Chem import AllChem
smi = 'CCOC(=O)C1=C(COCCN)NC(C)=C(C1c1ccccc1Cl)C(=O)OC'      # amlodipine (PubChem CID 2162)
m = Chem.AddHs(Chem.MolFromSmiles(smi))
AllChem.EmbedMolecule(m, randomSeed=7); AllChem.MMFFOptimizeMolecule(m)
conf = m.GetConformer(); keep = [a.GetIdx() for a in m.GetAtoms() if a.GetSymbol() != 'H' or a.GetNeighbors()[0].GetSymbol() in 'NO']
idx = {k: i for i, k in enumerate(keep)}
P = [list(conf.GetAtomPosition(k)) for k in keep]; c = [sum(p[j] for p in P) / len(P) for j in range(3)]
atoms = [[m.GetAtomWithIdx(k).GetSymbol(), *[round(P[i][j] - c[j], 3) for j in range(3)]] for i, k in enumerate(keep)]
bonds = [[idx[b.GetBeginAtomIdx()], idx[b.GetEndAtomIdx()], b.GetBondTypeAsDouble()] for b in m.GetBonds() if b.GetBeginAtomIdx() in idx and b.GetEndAtomIdx() in idx]
json.dump({'name': 'amlodipine', 'smiles': smi, 'atoms': atoms, 'bonds': bonds}, open('motion/src/p3b/data/amlodipine.json', 'w'))
print(len(atoms), len(bonds))

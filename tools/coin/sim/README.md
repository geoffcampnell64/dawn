COIN-LAND_sim.csv.gz: tools/coin/coinsim.c run with `./coinsim 0.12 5 1.5 130 0 6.5 0.3 1.0e-6` (Hunt-Crossley alpha 0.9 s/m),
i.e. dropped from 12 cm, axis 5 deg off horizontal, 1.5 rad/s tumble, 130 rad/s spin about the vertical, mu 0.3.
Edge strike at 0.144 s, hop to 18 mm (centre 37 mm), smaller hops, upright spin 19 -> 3 turns/s, then the lean rocks 6 -> 45 deg
with a growing swing from ~3.8 s; it starts to go down after 5.2 s. tools/coin/coin_physics.py plays it (cut at sim 5.09 s).

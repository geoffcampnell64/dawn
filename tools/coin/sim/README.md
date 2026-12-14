COIN-LAND_sim.csv.gz: tools/coin/coinsim.c run `./coinsim 0.091 5.4 3.6 122 0.002 7 0.39 1.0e-6` (Hunt-Crossley alpha 0.9 s/m):
dropped from 9 cm, axis 5.4 deg off horizontal, 3.6 rad/s tumble, 122 rad/s spin about the vertical, mu 0.39.
Chosen from ~190 runs (Geoff, 14 Dec: "make sure the coin is not decided at the end"): after the bounce and the fast spin it rocks
side to side THROUGH upright, heads side then tails side, with a growing swing (+-25, -35/+38, then -49 deg at 4.75 s). It passes
back through upright at 4.92 s: that is the cut (coin_physics.py --tcut 4.92). It only falls (heads) after 5.3 s, off screen.
Most runs keep one face up from the bounce on (decided early, even if you can't see it); this one is genuinely undecided at the cut.

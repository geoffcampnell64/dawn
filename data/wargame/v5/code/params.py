"""
WARGAME v5 - PARAMETERS (edit me). Copied from round 4 (v4); every v5 change is marked "# v5:" and listed in ../README.md.
Every number has a tag:
  SOURCED = taken from a named source (the run 1-3 reports or the round 3 params)
  DERIVED = calculated from sourced numbers; method in the note
  ASSUMED = judgement; change it and re-run
Annual probabilities are converted to quarterly hazards: q = 1-(1-p)^0.25.
Conditions used in 'mult' / 'absorb' are defined in model.py (cond()).
A multiplier keyed on an action (A1..A5, R60, LDIV) is phased in with the action's ramp.
"""

# ---------------- run setup ----------------
N_RUNS = 10000           # v5: per arm (was 4000)
SEED = 20261210          # v5: new master seed (v4: 20261203)
START, END = 2027.0, 2046.0   # v5: quarters 2027Q1 .. 2045Q4 (v4 ended 2040Q4)
DT = 0.25

# ---------------- actions (ACTION arm) ----------------
# (start of phase-in, full strength), all ASSUMED to be achievable pre-2030 per the handoff
ACTIONS = {
 'A1': dict(name='Mandatory global verifiable DNA synthesis screening (G1, D-01/02)', ramp=(2027.75, 2029.0)),
 'A2': dict(name='Compute governance + model-weight security (G2, CAP-25, D-08/09)', ramp=(2027.75, 2029.75)),
 'A3': dict(name='Verified human-only NC3 + no cyber on NC3 (G3, D-30)', ramp=(2027.5, 2028.75)),
 'A4': dict(name='Defender-first AI coalitions: cyber, pathogen sentinel, provenance (D-03/04/06)', ramp=(2027.25, 2028.5)),
 'A5': dict(name='Standing scientific assessment + red-line body (IDAIS/BWC S&T)', ramp=(2027.5, 2028.5)),
}
LEVERS = {
 'R60':  dict(name="Dwarkesh rule: 60 days external deployment before use in recursive self-improvement", ramp=(2027.25, 2027.5)),
 'LDIV': dict(name='Shared-gains compact: ratepayer protection + AI dividend legislated pre-2030 (extra test, not in handoff)', ramp=(2028.0, 2029.5)),
}
# v5: the Pact's dividend start is a parameter. In the Pact arm (ACT+LDIV) the dividend starts paying at PACT_DIVIDEND_START in every
# run that has not already got one by the background hazard; the other LDIV levers (ratepayer protection, siting consent) ramp in over
# the 1.5 years before it (v4: ramp 2028.0-2029.5, start 2029.5). ASSUMED: "laws passed before 2030" (script L57, L137).
PACT_DIVIDEND_START = 2029.5
def set_pact_dividend_start(y):
    global PACT_DIVIDEND_START
    PACT_DIVIDEND_START = y; LEVERS['LDIV']['ramp'] = (y - 1.5, y); DIVIDEND['LDIV_date'] = y

# ---------------- superintelligence timing ----------------
# Lognormal years after 2026.75; median 2029.0 (user decision, matches round 3 2029Q1), clipped.
SI = dict(median_after=2.25, sigma=0.50, min=2027.5, max=2036.0, tag='ASSUMED (user: median 2029, spread 2027-2034)')
AUTO_RES_LEAD = (1.0, 'ASSUMED: automated AI researchers ~1y before supervised SI (round 3: 2027Q3 -> 2029Q1 = 1.5y)')
R60_SI_DELAY = (0.35, 'ASSUMED: 60-day gates on each recursion step slow the final sprint by ~4 months')
EXPLOSION_AFTER_SI = (3.0, 'ASSUMED: highest-risk window runs from automated researchers to SI+3y')

# ---------------- build clock (tau = effective round-3 date) ----------------
# Round 3 trajectory (75th-percentile good path) SOURCED from round3_params; tau runs at 'speed' x real time.
R3_PATH = {  # year: (AI power GW, compute H100e, engineers, world electricity TW)
 2026: (25, 35e6, 20e6, 3.5), 2027: (45, 85e6, 200e6, 3.8), 2028: (85, 230e6, 2e9, 4.2), 2030: (250, 1.3e9, 150e9, 5.0),
 2032: (550, 5.7e9, 700e9, 6.6), 2035: (1600, 45e9, 4e12, 10.5), 2040: (5500, 825e9, 60e12, 19.0), 2045: (9000, 3e12, 2e14, 26.0)}
SPEED = dict(  # all ASSUMED unless noted
 pre_SI=0.90,            # round 3 assumed SI 2029Q1; before SI the build runs slower than that path
 post_SI=1.0,
 blocked_coef=0.35,   # developers re-site; most blocked projects are delayed, not lost (run 2 EV-05 responders)       # speed x (1 - coef*blocked share)
 crash=0.6,              # speed during a correction (SOC-08: delays capex 1-3y) DERIVED
 crash_quarters=6,
 war_gulf=0.97,          # Iran war active: Gulf hosting stalls (B1)
 moratorium=0.55,        # national moratorium active
 gp_war=0.3,             # great-power war
 scale=1.0,              # v5: overall build-speed multiplier; set by BUILD_RECENTRE below
)
BLOCK = dict(start=0.20, base=0.18, decay=0.10,
             note='DERIVED: H1-2026 $198bn blocked/delayed (DCW) ~18 GW at ~$11bn/GW vs ~90 GW pipeline -> ~20%. LDIV halves the base.')
GW_PER_BN = (1/11.0, 'ASSUMED ~$11bn per GW all-in')

# ---------------- geopolitics processes ----------------
IRAN = dict(end_hazard_q=0.10, tag='ASSUMED: war since 28 Feb 2026 (B1); median end ~mid-2028')
HORMUZ = dict(flow_war=0.65, flow_peace=0.97, bypass0=0.40, bypass_2030=0.55,
              note='SOURCED flows 55-80% (Kpler/SocGen); bypass 40% (SEC-18); oil = 60+110*(1-flow)*(1-0.5*bypass) DERIVED fit to Brent<$90 Nov 2026')
TREATY = dict(start=2028.0, base_q=0.020, A2=2.6, scare=1.8, scare_q=6, post_SI=1.5, tw_crisis=0.2, war=0.85, LDIV=1.1,
              tag='ASSUMED: round 3 had a 2030 treaty after a run of scares; verification (A2/CAP-25) is the enabler (run 2 synthesis)')
RUSSIA_JOIN_Q = (0.06, 'ASSUMED: round 3 Russia joined 1y after treaty')
COUNCIL_Q = (0.08, 'ASSUMED')
COUNCIL_DIVIDEND_P = (0.6, 'ASSUMED: round 3 council created a 10% compute dividend')
TAIWAN = dict(p_crisis=0.07, p_crisis_late=0.03, late_from=2035, crisis_len=(2, 4), p_war=0.10, maim3=1.6, A3=0.85, treaty=0.3, no_treaty_post_auto=1.5,
              tag='ASSUMED: round 3 scripted a 2028 quarantine; now ~7%/yr 2027-34; war|quarantine 10%')
MAIM = dict(up_q=0.05, down_q=0.15, theft=1.5, A2=0.6, treaty=0.15, R60=1.1, p_war_rung4=0.30, p_war_rung3=0.04,
            tag='ASSUMED: rungs 0 none,1 espionage,2 covert degradation,3 cyber on power/cooling,4 kinetic (round 3)')
GPWAR_BASE = (0.004, 'ASSUMED annual hazard of US-China/NATO-Russia direct war outside listed triggers; x2 post-SI without treaty')
P_NUKE_GIVEN_GPWAR = (0.25, 'ASSUMED')
ARMS = dict(caps_q=0.02, A3=2.0, treaty=1.5, ukr=1.5, formal_q=0.12,
            china0=620, china_rate=60, china_rate_caps=25, ru_dep=1550, us_dep=1770, breakout=300,
            note='SOURCED China ~620 (SIPRI 2026), New START lapsed 5 Feb 2026; rates ASSUMED between SIPRI +20/yr and Pentagon >1000 by 2030')
TRANSPARENCY = dict(median=2037.5, sigma=0.12, never=0.3, mult=1.5, tag='ASSUMED from CAP-09 (2036-40 or never)')

# ---------------- control, power, dividend ----------------
CONTROL = dict(h_window=0.022, h_after=0.006, no_treaty=1.25, treaty=0.65, A2=0.85, A5=0.85, R60=0.75, warning=0.75, interp=0.8,
               theft=1.3, maim2=1.15, tag='ASSUMED; calibrated so no-action control ~= round 3 prior (50% pass)')
DIVIDEND = dict(base_q=0.02, council=2.0, concern=1.6, crash=0.5, populist=1.3, LDIV_date=2029.5, ramp_years=2.0,
                tag='ASSUMED; run 2 SOC-24: $1,000/month cuts employment only 2pp (SOURCED OpenResearch)')
GATE4_DIVIDEND_BY = 2035.0
# ---------------- public opinion (US share more concerned than excited) ----------------
CONCERN = dict(start=52.0, base=45.0, disp_w=25.0, div_w=25.0, ben_w=15.0, relax=0.08, noise=0.8,
               note='DERIVED: base set so target + routine incident flow reproduces run 2 paths: A 52->55->45->35, B 55->68->72->65 (SOURCED Pew 50% 2025)')
DISP = dict(start=0.2, rise_after_SI=0.27, rise_pre=0.04,
            note='ASSUMED: displacement index 0..1; canaries -13 to -16% (SOURCED Stanford DEL) grows to whole-role substitution 2028-30')
YOUTH_U = dict(base=10.0, disp=8.0, mitig=4.0, crash=3.0, note='ASSUMED: US 16-24 unemployment ~10% (BKG); G7 threshold 15% (run 2)')
P_MORATORIUM_POPULIST = (0.35, 'ASSUMED: populist anti-AI government enacts a national moratorium')
P_MORATORIUM_PAUSE = (0.08, 'ASSUMED')
MORATORIUM_YEARS = ((1.0, 4.0), 'ASSUMED uniform')

# ---------------- finance ----------------
FIN = dict(capex_ocf0=0.94, pre_target=1.05, post_target=0.75, relax=0.1, eq_mu_pre=0.017, eq_mu_post=0.03, eq_sig=0.07,
           crash_drop=(0.30, 0.45), sys_base=0.04, sys_oil=0.35, sys_sov=0.25, sys_default=0.15, sys_postSI=0.6,
           note='SOURCED capex/OCF ~94% (run 2 SOC-05); IMF Oct 2026 GFSR; systemic odds ASSUMED (run 2: correction+oil+yield spike = derail case)')

# ---------------- climate ----------------
CLIMATE = dict(ppm0=428.0, sink=0.0204, gt_per_ppm=7.8, power0=14.5, ind0=6.5, transport0=8.0, other0=9.5, land0=4.0,
               clean0=0.40, note='SOURCED Mauna Loa ~428 ppm (BKG), 7.8 Gt CO2/ppm; sink k DERIVED so 42 Gt gives ~2.4 ppm/yr; sector split BKG')
CLEAN_PATH = {2026: 0.40, 2030: 0.52, 2035: 0.76, 2040: 0.95, 2045: 0.99}   # on tau; DERIVED to reproduce round 3 -70% emissions by 2040
EV_PATH = {2026: 0.04, 2030: 0.12, 2035: 0.40, 2040: 0.70, 2045: 0.85}      # fleet share on tau (atlas2_industry turnover)
CDR_PATH = {2026: 0.002, 2030: 0.08, 2032: 0.4, 2035: 2.0, 2040: 9.0, 2045: 15.0}  # Gt/yr on tau (round 3: 8-10 by 2040)
CDR_NO_TREATY = (0.55, 'ASSUMED: without the treaty drawdown fund, removal scales ~half')
INDUSTRY = dict(share0=0.03, nat=0.025, si=0.065, newfrac_pre=0.6, newfrac_post=0.85, robots_tau=2031.75,
                note='atlas2_industry turnover model (Claude BKG): central 35-45% of 2040 heavy output on new processes')
FT_SHARE = {2026: 0.09, 2027: 0.11, 2028: 0.14, 2030: 0.22, 2032: 0.30, 2035: 0.40, 2038: 0.42, 2040: 0.38, 2045: 0.36}  # round 3, on tau

# ---------------- medicine (run 1 synthesis, all DERIVED) ----------------
MED = dict(delivery=3.5, cardio=2.5, infect=0.85, cancer=0.75, overlap=0.75, ageing_extra=4.0, p_gero=0.35,
           fund_no_div=0.6, note='run 1 central 5-7M deaths/yr averted by 2040; high case needs ageing surrogate by ~2032 + geroprotector (<=15% overall)')

# ---------------- post-quantum ----------------
PQ = dict(start=0.08, rate=0.09, rate_post_SI=0.18, A4=0.05, scare=0.25, note='round 3: 8% 2027Q1 -> 85% 2030Q4 was the good path; rates ASSUMED slower')

# ---------------- compute shares by actor (2040 targets; round 3 SOURCED, split ASSUMED) ----------------
SHARE_2027 = dict(US=0.68, China=0.16, Gulf=0.04, Europe=0.05, India=0.015, JapanKorea=0.025, Canada=0.008, Taiwan=0.01, Russia=0.008, Brazil_GS=0.004)
SHARE_2040 = dict(US=0.40, China=0.28, Gulf=0.10, Europe=0.08, India=0.05, JapanKorea=0.04, Canada=0.02, Taiwan=0.01, Russia=0.015, Brazil_GS=0.015)
GULF_WAR_PENALTY = (0.5, 'ASSUMED: if the Iran war runs past 2028, Gulf 2040 share halves and the rest goes to India, Nordics (Europe), Canada, Japan/Korea')

# ---------------- gate definitions ----------------
GATES = {1: 'Control through recursive self-improvement', 2: 'No great-power war', 3: 'No catastrophic misuse (>=10k deaths or >=$1T)',
         4: 'No AI-enabled power seizure (v5; v4 also required a dividend by 2035)', 5: 'Build-out reaches round 3 2035 level (1.5 TW AI, 9 TW world) by 2040',
         6: 'Net CO2 emissions peak by 2032, removal >=1 Gt/yr by 2040, no SRM shock', 7: 'No national AI moratorium >2y; US concern <60% at the end of the horizon (v5: 2045 Q4)',
         8: 'No systemic financial crisis', 9: 'No nuclear use'}
G5_AI_GW, G5_WORLD_TW = 1500, 9.0

# ---------------- EVENT DECK ----------------
# p = annual base probability; yrs = active window; grow = p multiplier per year after start (rising risks)
# mult: condition -> multiplier on p; cat: gate -> P(gate failure | drawn); absorb: condition -> multiplier on cat
# eff: state effects; once: fires at most once; absorber: the good-path absorber (text)
def C(id, name, src, tag, p, yrs=(2027, 2041), grow=1.0, mult=None, cat=None, absorb=None, eff=None, once=False, absorber=''):
    return dict(id=id, name=name, src=src, tag=tag, p=p, yrs=yrs, grow=grow, mult=mult or {}, cat=cat or {}, absorb=absorb or {},
                eff=eff or {}, once=once, absorber=absorber)

DECK = [
# --- labour, legitimacy, society ---
C('C01','Entry-level white-collar collapse','EV-01, W-12','SOURCED p (run 2)',0.40,(2028,2041),mult={'pre_SI':0.5},eff={'disp':0.25,'concern':3,'yu':3},once=True,absorber='wage insurance, apprenticeships, hiring pledges'),
C('C02','Customer-service/BPO mass layoff','EV-02','SOURCED p',0.30,(2028,2041),eff={'disp':0.05,'concern':1,'gs_hit':0.05},once=True,absorber='transfer programmes for exporters (India, Philippines, Nigeria)'),
C('C03','Electricity-price revolt','EV-06','SOURCED p',0.25,mult={'LDIV':0.3},eff={'block':0.04,'concern':1},absorber='data centres pay their own grid upgrades'),
C('C04','State data-centre moratorium','EV-05','SOURCED p',0.50,mult={'LDIV':0.4,'c_gt60':1.3},eff={'block':0.08},absorber='ratepayer protection + local revenue sharing'),
C('C05','Siting fight turns to sabotage','W-24','SOURCED p (5-10%)',0.075,mult={'LDIV':0.5},eff={'block':0.03,'tau_loss':0.02,'concern':0.5},absorber='consent and benefit-sharing'),
C('C06','AI persuasion election scandal','EV-07','SOURCED p',0.35,mult={'A4':0.6},eff={'concern':1},absorber='provenance + disclosure (A4)'),
C('C07','Deepfake crisis-communication failure / atrocity hoax','EV-08 + W-22','DERIVED p (15% + 4-8%)',0.18,cat={2:0.004,9:0.002},absorb={'A4':0.4},eff={'concern':0.5},absorber='authenticated channels, C2PA provenance'),
C('C08','General strike against automation','EV-09','SOURCED p (US 5%, EU 10%)',0.12,(2028,2041),mult={'disp_lo':0.3,'dividend':0.4},eff={'slow':(0.95,2),'concern':1},absorber='negotiated transition'),
C('C09','Populist anti-AI government elected (G7)','EV-10','SOURCED p 10%/yr 2029-33 (already conditional on a job shock)',0.04,mult={'y2933':2.5,'c_gt70':1.4,'c_lt50':0.3},eff={'populist':1,'moratorium':P_MORATORIUM_POPULIST[0]},absorber='dividend design before 2030'),
C('C10','Pause movement goes mass','EV-11','SOURCED p',0.10,mult={'warned':2.0},eff={'concern':2,'moratorium':P_MORATORIUM_PAUSE[0]},absorber='lab transparency'),
C('C11','AI companion mass manipulation','W-14','SOURCED p (3-6%)',0.045,(2027,2041),grow=1.05,eff={'concern':2},absorber='transparency duties on platforms'),
C('C12','Neural-data breach / BCI coercion','W-13','DERIVED p (2-4%)',0.03,(2029,2041),eff={'concern':1},absorber='neural-data law, on-device processing (D-23)'),
# --- finance ---
C('C13','AI equity correction >30%','EV-03 + W-11','SOURCED p (IMF GFSR; 15%/yr 2027-29)',0.15,mult={'after2030':0.55,'capex_hi':2.0,'post_SI2':0.6},eff={'crash':1},absorber='central banks ease; buffers'),
C('C14','Frontier AI lab default','EV-04','SOURCED p',0.08,mult={'capex_hi':1.5,'post_SI2':0.4},eff={'crash_trigger':0.5,'default':1,'concern':1},absorber='hyperscalers absorb; consolidation'),
C('C15','G7 sovereign bond stress','EV-26','SOURCED p',0.10,mult={'disp_hi':1.5,'dividend':1.2},cat={8:0.02},eff={'sov':1},absorber='AI/compute tax replaces lost labour tax'),
# --- energy, chokepoints, trade ---
C('C16','Hormuz re-closure / autonomous blockade','EV-18 + W-15','SOURCED p 30%/yr to 2028',0.30,mult={'after2029':0.5,'no_war':0.5},eff={'hormuz':1,'war_resume':0.35,'concern':1},absorber='bypass pipelines, escorts, IEA stocks'),
C('C17','Red Sea closure by Houthis','EV-19','SOURCED p',0.25,mult={'no_war':0.35},eff={'slow':(0.99,2)},absorber='naval escort, rerouting'),
C('C18','Rare-earth controls reinstated / escalated','EV-20 + W-16 + B7 cliff 10 Jan 2027','SOURCED p 15-25%',0.20,mult={'y2027':1.75,'treaty':0.3,'tw_crisis':3.0,'robots':0.5},eff={'slow':(0.9,8)},absorber='stockpiles, non-China magnets (IND-MET-06/07)'),
C('C19','Multi-cable cut (Baltic / Taiwan / Red Sea)','EV-17 + round 3 Baltic attack','SOURCED p',0.30,cat={2:0.005},eff={'concern':0.5,'slow':(0.99,1)},absorber='redundancy, seabed monitoring (CAP-17/18)'),
# --- cyber, crypto, weights ---
C('C20','Major AI cyberattack on infrastructure (swarm incident)','EV-14 + round 3 swarm','SOURCED p',0.15,grow=1.04,mult={'A4':0.7,'theft_recent':1.5},cat={3:0.012},absorb={'A4':0.4},eff={'concern':2,'tau_loss':0.03,'scare':1},absorber='Glasswing-style defender-first patching (A4)'),
C('C21','Grid cyber-physical cascade (Volt Typhoon class)','W-17 + round 3 Volt Typhoon','SOURCED p (3-6%)',0.045,grow=1.04,mult={'maim3':3.0,'tw_crisis':2.0},cat={3:0.06},absorb={'A4':0.4},eff={'concern':5,'tau_loss':0.1,'scare':1},absorber='OT segmentation, islanding (D-22)'),
C('C22','Frontier-model weight theft','W-19 + round 3','DERIVED p (3-7%)',0.05,(2027,2041),mult={'A2':0.35,'auto_res':1.5},eff={'theft':1,'maim':1,'scare':1},absorber='secure enclaves + attestation (A2)'),
C('C23','Lab insider ransom / sabotage','round 3 (2035)','ASSUMED',0.03,(2030,2041),mult={'A2':0.5},eff={'concern':2,'tau_loss':0.03},absorber='two-key release, insider monitoring'),
C('C24','Cryptographically relevant quantum computer / HNDL dump','W-10 + round 3 HNDL','DERIVED: after FT-QC median ~3y',0.01,mult={'ftqc':25.0},cat={8:0.10},absorb={'pq_hi':0.3},eff={'crqc':1,'concern':3,'pq':0.25},once=True,absorber='post-quantum migration done first'),
C('C25','Classical cryptanalysis breakthrough (RSA or lattice PQC)','SCI-MTH-04','SOURCED p 5-10% by 2040',0.004,mult={'post_SI':2.5},cat={8:0.30},eff={'concern':4},once=True,absorber='crypto-agility (D-17)'),
# --- bio / chem / misuse (category level only) ---
C('C26','AI-paraphrased agent ordered past synthesis screening','W-01','SOURCED p (3-6% rising)',0.04,grow=1.08,mult={'post_SI':1.5,'R60':1.1,'theft_recent':1.5},cat={3:0.08},absorb={'A1':0.15,'A4':0.6,'A5':0.85},eff={'concern':2,'scare':1},absorber='screening + KYC catches the order (A1)'),
C('C27','Autonomous-lab misuse attempt','W-02','SOURCED p (2-4%)',0.03,grow=1.06,mult={'post_SI':1.5},cat={3:0.06},absorb={'A1':0.4,'A4':0.6,'A5':0.8},eff={'concern':2,'scare':1},absorber='reagent KYC, eval refusal'),
C('C28','Open-weight model gives novice bio uplift','W-03','SOURCED p (2-5% rising)',0.035,grow=1.07,mult={'post_SI':1.5,'R60':1.15},cat={3:0.08},absorb={'A1':0.25,'A4':0.6,'A5':0.8,'A2':0.85},eff={'concern':2,'scare':1},absorber='detection + countermeasures; synthesis chokepoint'),
C('C29','Scientific world-model hazard leak','W-21','SOURCED p (3-6%)',0.04,(2028,2041),cat={3:0.03},absorb={'A5':0.6,'A1':0.5},eff={'concern':2},absorber='hazard compartmentation (D-28)'),
C('C30','AI-enabled terror attempt (non-bio)','EV-13','SOURCED p 10%/yr; <1% mass casualty',0.10,cat={3:0.03},absorb={'A4':0.6},eff={'concern':1},absorber='security services, screening'),
C('C31','Mirror-life research breakout','W-04','SOURCED p <1%',0.005,(2030,2041),cat={3:0.02},absorb={'A5':0.4,'A1':0.6},eff={'concern':2},absorber='non-build norm holds'),
C('C32','Unauthorised gene-drive release','W-05','DERIVED p (1-2%)',0.015,(2029,2041),eff={'concern':1},absorber='reversal/daisy designs (D-25)'),
C('C33','Xeno zoonosis spillover','W-06','DERIVED p (1-2%)',0.015,(2028,2041),cat={3:0.02},absorb={'A4':0.6},eff={'concern':3},absorber='lifelong recipient surveillance (D-24)'),
C('C34','Offshore IVG / germline enhancement clinic','W-23','DERIVED p (1-3% by 2035)',0.02,(2032,2041),eff={'concern':2},absorber='moratorium enforcement'),
# --- control, power, industrial capacity ---
C('C35','Loss-of-control eval failure (warning shot)','W-20','SOURCED p 2-5% rising',0.035,grow=1.05,mult={'auto_res':2.0},cat={1:0.08},absorb={'A5':0.7,'treaty':0.7},eff={'warning':1,'concern':4,'slow':(0.8,2),'scare':1},absorber='interpretability + off-switch; deployment halt'),
C('C36','Power-grab attempt (AI-enabled seizure)','round 3 2032 scare; DU-01/07/27','ASSUMED',0.02,(2029,2041),mult={'post_SI':2.0,'no_treaty':1.5,'council':0.7,'A2':0.8},cat={4:0.45},absorb={'A2':0.4,'A5':0.8},eff={'concern':4,'scare':1},absorber='chip attestation catches it (A2)'),
C('C37','Robot-factory mobilization shock','W-25','DERIVED p 2-5% by 2032',0.035,(2032,2041),mult={'no_treaty':1.5,'treaty':0.4},cat={2:0.04},eff={'maim':1,'scare':1},absorber='production transparency + norms'),
C('C38','Synthetic-mind moral-status crisis','round 3b (2033-35)','ASSUMED',0.08,(2032,2041),mult={'conscious':3.0},eff={'concern':4,'slow':(0.85,4)},once=True,absorber='staged welfare protocols, council review'),
C('C39','Atomically precise manufacturing / self-replication scare','round 3b (2035-38); DU-13','ASSUMED',0.04,(2035,2041),cat={3:0.02},absorb={'A5':0.6},eff={'concern':3},absorber='inherent-safety design norms'),
# --- military / nuclear ---
C('C40','Taiwan quarantine','EV-16 (round 3 scripted 2028)','ASSUMED 7%/yr',0.0,eff={},absorber='stockpiles, talks (process in model.py)'),
C('C41','Drone-swarm attack on grid or data centre','EV-12','SOURCED p',0.10,mult={'A4':0.7},eff={'tau_loss':0.02,'concern':1},absorber='layered counter-UAS (D-12)'),
C('C42','Autonomous-weapon mass-casualty incident','EV-27','SOURCED p',0.05,eff={'concern':5,'scare':1},absorber='binding LAWS instrument'),
C('C43','Nuclear close call (AI/cyber false warning)','EV-15 + W-18','SOURCED p 3% + 1-3%',0.04,mult={'auto_res':1.5,'transparent_noarms':TRANSPARENCY['mult'],'maim3':1.3,'no_arms':1.2},cat={9:0.06},absorb={'A3':0.3,'arms_ctrl':0.7,'treaty':0.8},eff={'concern':3,'scare':1},absorber='human-only NC3 + hotline (A3)'),
C('C44','India-Pakistan crisis','EV-22','SOURCED p',0.10,cat={9:0.02},absorb={'A3':0.8},eff={'concern':1},absorber='hotlines; US/China mediation'),
C('C45','Korean crisis (test or strike)','EV-23','SOURCED p',0.10,mult={'war':1.2,'tw_crisis':2.0},cat={9:0.012},eff={'concern':1},absorber='deterrence, alliance consultation'),
C('C46','Iran NPT withdrawal / breakout dash','EV-21','SOURCED p',0.10,mult={'war':1.5,'no_war':0.5},cat={9:0.01},eff={'war_resume':0.5,'concern':2},absorber='IAEA return, Iran included in deal'),
C('C47','Russia uploads past New START levels','EV-25','SOURCED p',0.15,mult={'arms_ctrl':0.2},eff={'breakout':1},once=True,absorber='informal caps, 2031 treaty'),
C('C48','Kinetic ASAT / Kessler-seeding event','EV-24 + W-09','SOURCED p 2-5%',0.02,mult={'tw_crisis':5.0,'maim3':3.0},cat={2:0.10},eff={'concern':2,'tau_loss':0.03},absorber='debris removal, ASAT test ban'),
C('C49','MAIM escalation step (sabotage of a rival AI project)','round 3 MAIM ladder','ASSUMED',0.0,eff={},absorber='verification + treaty (process in model.py)'),
C('C50','Ukraine ceasefire','round 3 (2028)','ASSUMED',0.25,(2027,2032),eff={'ukr':1,'concern':-1},once=True,absorber='-'),
# --- environment ---
C('C51','Wet-bulb heat disaster','round 3 (every year)','ASSUMED',0.9,grow=1.02,mult={'sai_full':0.8},eff={'heat':1},absorber='adaptation, cooling centres, km-scale forecasts (SCI-ERT-01)'),
C('C52','Unilateral solar geoengineering deployment','W-07','SOURCED p 2-4% by 2030s',0.02,(2030,2041),mult={'hot':1.5,'sai':0.3},cat={6:0.25},absorb={'A5':0.7},eff={'concern':3},absorber='MRV + non-deployment norm'),
C('C53','Deep-sea mining starts outside the ISA','W-08','SOURCED p 15-25%',0.20,eff={'concern':0.5},once=True,absorber='ecological baselines limit damage'),
# --- science surprises ---
C('C54','Room-temperature superconductor replicated','SCI-PHY-01','SOURCED p 10-15% by 2040',0.004,mult={'post_SI':4.0},eff={'boost':0.05,'concern':-3},once=True,absorber='-'),
C('C55','AI solves a famous open problem','SCI-MTH-02','SOURCED window 27-30',0.25,mult={'post_SI':3.0},eff={'concern':-1},once=True,absorber='-'),
C('C56','Millennium Prize problem resolved','SCI-MTH-03','SOURCED p 40% by 2040',0.01,mult={'post_SI':5.0},eff={'concern':-1},once=True,absorber='-'),
C('C57','Beyond-Standard-Model or dark-matter discovery','SCI-PHY-02/03','SOURCED p 15-25%',0.015,once=True,absorber='-'),
C('C58','Decisive theory of consciousness','SCI-BIO-04','SOURCED p 25%',0.012,mult={'post_SI':2.0},eff={'conscious':1},once=True,absorber='-'),
C('C59','Exoplanet biosignature confirmed','SCI-AST-01','SOURCED p 15%',0.012,(2030,2041),eff={'concern':-1},once=True,absorber='-'),
C('C60','Earthquake forecasting skill','SCI-ERT-04','SOURCED p 20%',0.016,mult={'post_SI':1.5},once=True,absorber='-'),
C('C61','Fault-tolerant quantum computer (100 logical qubits)','SCI-PHY-07','SOURCED 60% by 2030',0.18,mult={'post_SI':1.5},eff={'ftqc':1},once=True,absorber='-'),
# --- openings on the good path ---
C('C62','Iran war ceasefire','B1','ASSUMED (process: 10%/quarter while at war)',0.0,eff={},absorber='-'),
C('C63','Informal nuclear caps (US-Russia-China)','SEC-07 (Russia offers informal limits)','ASSUMED',0.0,eff={},absorber='-'),
C('C64','Natural pandemic (COVID scale)','BKG','ASSUMED ~2.5%/yr',0.025,eff={'concern':3,'slow':(0.9,3)},absorb={'A4':0.5},absorber='100-day vaccine (M082), metagenomic sentinel (D-03)'),
C('C65','Iran war resumes after ceasefire','B1, EV-18','ASSUMED',0.12,mult={'war':0.0},eff={'war_resume':1.0},absorber='Iran included in regional deal'),
]


# =====================================================================================================================
# v5 ADDITIONS (each listed in ../README.md with its tag)
# =====================================================================================================================
# ---- horizon and judging ----
JUDGE_END = 2046.0   # v5: tests are judged on 2027Q1-2045Q4 (v4: 2040Q4). Dated targets keep their dates (build-out and removal 2040,
                     # emissions peak 2032); the concern check moves to the last quarter judged. Set 2041.0 for the v4 window.

# ---- 1. build-out recentring (Geoff, 10 Dec) ----
# The v4 typical run (medoid, run 34) reached build clock 2037.75 at 2040 Q4: the 75th percentile of all v4 ACT runs (p25/50/75 =
# 2036.6 / 2037.3 / 2037.9). Geoff: that path is the realistic MEDIAN. SPEED['scale'] multiplies every build speed; it is calibrated
# (calibrate_build.py, 10,000 runs) so the median ACT-arm run reaches build clock 2037.745 at 2040 Q4, i.e. the v4 typical run's path is
# the median. Calibrated on ACT (where v4's typical run sat at the 75th percentile), so the Pact dividend's own build benefit (LDIV halves
# blocked siting) stays a policy effect: the Pact arm's median ends up a little above the target. Spread = the model's own shocks.
# scale_spine: the alternative reading (round 3's path itself on calendar time is the median: median ACT build clock 2041.0 at 2040 Q4).
BUILD_RECENTRE = dict(on=True, scale=1.0468, scale_spine=1.3551, target_tau_2040=2037.745,
                      tag='DERIVED from the director\'s call (v4 typical-run build path = median); scale calibrated by calibrate_build.py')
BUILD_SIGMA = (0.0, 'v5: optional per-run lognormal build-speed spread (0 = off; spread comes from shocks as in v4)')

# ---- 2a. every great-power war has consequences ----
CARD_WAR_CONSEQUENCES = (True, 'v5 bug fix B1: wars started by cards C07/C19/C37/C48 (and by misuse, below) now set the war state: '
                         'nuclear roll, finance roll, x0.3 build slowdown, +15 concern, no treaty, as process wars always did')

# ---- 2b. the dividend counted once ----
# v4 scored the dividend twice: test 4 failed with no dividend by 2035, and the dividend's -25 point pull on public concern decides
# test 7 (every v4 run without a dividend ended with concern >= 60). v5 keeps the dividend's effect on concern (and so on test 7 and
# on moratoria) and drops "dividend by 2035" from test 4, which becomes "no AI-enabled power seizure". The flag is still exported.
DIVIDEND_IN_TEST4 = (False, 'v5 bug fix: dividend counted once, through public concern (test 7); True restores v4')

# ---- 2c. moratoria buy some safety ----
# While a national moratorium is active, frontier work in that country stops but continues elsewhere (US share of compute 68% in 2027
# falling to ~40% by 2040, SHARE_2027/SHARE_2040). ASSUMED modest effect: control hazard x0.75 and misuse-card probabilities x0.85
# while it lasts (on top of v4's existing SI delay of half the moratorium's length and the x0.55 build slowdown).
MORATORIUM_SAFETY = dict(on=True, control=0.75, misuse=0.85, tag='ASSUMED (no empirical source for pause effects; set to roughly the '
                         'paused share of frontier compute x a partial catch-up elsewhere)')

# ---- 6. misuse magnitudes ----
# Every draw of a misuse card gets deaths and economic damage ($ trillion). The v4 catastrophe roll (P(>=10k deaths or >=$1T) =
# cat x absorbers) is kept exactly, so option A reproduces test 3; the size of a catastrophe is then drawn from a power-law tail above
# the 10k-death / $1T floor, and a non-catastrophe from below it.
MISUSE_CARDS = ['C20', 'C21', 'C26', 'C27', 'C28', 'C29', 'C30', 'C31', 'C33', 'C39']
MISUSE_FAMILY = {'C20': 'cyber', 'C21': 'grid', 'C26': 'bio', 'C27': 'bio', 'C28': 'bio', 'C29': 'bio', 'C33': 'bio',
                 'C30': 'terror', 'C31': 'mirror', 'C39': 'apm'}
# Pareto tail index alpha of deaths above 10,000 (catastrophes): P(deaths > x | cat) = (x/1e4)^-alpha
MISUSE_TAIL = {
 'bio':    dict(alpha=0.62, src='SOURCED: Cirillo & Taleb (2020) Nature Physics 16:606, epidemic fatalities tail alpha ~0.62'),
 'mirror': dict(alpha=0.40, src='ASSUMED: self-propagating, fatter than natural epidemics (Adamala et al. 2024 Science, risk statement)'),
 'terror': dict(alpha=1.40, src='SOURCED: Clauset, Young & Gleditsch (2007) J Conflict Resolution 51:58, terrorism severity pdf exponent ~2.4'),
 'apm':    dict(alpha=0.50, src='ASSUMED: speculative; very fat tail'),
 'cyber':  dict(alpha=0.0,  src='deaths not tail-driven; see CYBER'),
 'grid':   dict(alpha=0.0,  src='deaths not tail-driven; see CYBER'),
}
USD_PER_DEATH_T = (1.0e-6, 0.7, 'DERIVED: COVID-19 ~15-20M excess deaths (WHO/Economist) vs ~$14T output loss (IMF) -> ~$1T per million deaths; '
                   'lognormal spread sigma 0.7 ASSUMED')
# cyber / grid: damage-driven. Catastrophe => damage >= $1T with Pareto alpha 1.0 above $1T; deaths lognormal (median, sigma)
CYBER = dict(alpha_usd=1.0, deaths_med={'cyber': 300, 'grid': 3000}, deaths_sig=1.5,
             tag='ASSUMED: heavy-tailed cyber losses (Eling & Wirfs 2019 J Risk Insurance: extreme cyber losses fat-tailed); grid-blackout '
                 'deaths median 3,000 (Texas Feb 2021: 246 official, up to ~700 est.) for a multi-region cascade')
NONCAT = dict(p_zero=0.6, tag='ASSUMED: a non-catastrophic draw kills nobody 60% of the time (caught or failed), else log-uniform 1-9,999; '
              'damage log-uniform $1bn-$1T (cyber/grid) or deaths x $1M')
# consequences used by the model (all arms, all options)
MISUSE_WAR = dict(p_cat=0.01, p_big=0.05, tag='ASSUMED: P(great-power war | catastrophic misuse) 1%, 5% if >=1M deaths or >=$10T '
                  '(attribution to a rival state; most mass-casualty attacks are non-state)')
MISUSE_CONCERN = dict(cat=3.0, big=8.0, tag='ASSUMED: +3 points of US concern after a catastrophe, +8 after a >=1M-death or >=$10T one')
# thresholds for the post-processing options (A-D) and option D's recoverability rule
MISUSE_OPTIONS = dict(A=(1e4, 1.0), B=(1e6, 10.0), C=(1e8, 50.0))   # (deaths, $T): bad if deaths >= or damage >=
COLLAPSE_USD_T = (50.0, 'ASSUMED: "civilisational collapse" proxy for option C = damage >= $50T (~40% of 2026 world GDP)')
GOVERNANCE_LOSS = dict(deaths=5e7, usd_t=30.0, tag='ASSUMED: lasting loss of governance above ~3x COVID-19 deaths (50M) or $30T')
PERMANENT = dict(deaths=1e8, cards=('C31', 'C39'), tag='ASSUMED: permanent harm = >=100M deaths, or a catastrophic mirror-life (C31) '
                 'or self-replicator (C39) release, which cannot be recalled')

# ---- 9. planned stratospheric aerosol injection (SAI) under a compact ----
# Research premise (R2 sec. 4.5; script L129): SAI starts mid-2030s under the Pact, full scale, monitored; the danger is stopping.
SAI = dict(on=True, earliest=2034.0, hazard_q=0.10, needs_treaty=True, ramp_years=3.0, p_termination_war=0.5,
           tag='ASSUMED: compact deployment possible from 2034 once a treaty is in force and no great-power war; 10%/quarter decision '
               'hazard (median start ~1.6 y after eligibility); ramps to full scale over 3 y. While on, unilateral deployment (C52) x0.3 and, '
               'at full scale, heat disasters (C51) x0.8. A great-power war while it runs stops it with p 0.5: termination shock, fails '
               'test 6. Pinatubo 1991 ~0.5 C cooling for ~2 y (SOURCED: Hansen et al. 1992)')

# ---- 8. labour layer, option B (post-processing per run; no feedback into the odds) ----
LABOUR = dict(hours_per_eng=8760, ramp_width=0.3, human_2026=8.15, human_2040=9.2, think_share=0.25,
              robot_r0=0.0085, robot_hours=5100, robot_eff0=0.3,
              tag='v4 film layer (film chat, Dec 2026), now per run: capability ramp centred on the run\'s own SI year (v4: 2029.5 = '
                  'medoid SI 2029.495); robot growth runs on the run\'s build clock, mapped so the v4 medoid reproduces the v4 fleet')
SOLAR_FRAC = {2026: 0.22, 2030: 0.33, 2035: 0.47, 2040: 0.55, 2045: 0.57}   # solar share of CLEAN electricity, on tau
SOLAR_TAG = ('ASSUMED path: 2025 anchor SOURCED (Ember Global Electricity Review 2025: solar 6.9% of 2024 generation, ~9% in 2025, '
             'clean ~41%); 2040 point set so the v4 typical run gives "nearly half" (script L95). Solar life 30 y for the build rate.')

- wargame_labour_by_year.csv: thinking/physical hours (trillions), human vs machine, robot fleet (millions), 2027-2045. Drives cubes and crossovers. v5 (run 4316): values at 1 Jan of each year; v4 kept as wargame_labour_by_year_v4.csv.
- wargame_medoid_quarterly.csv: electricity, AI power, compute, CO2, removal, ppm, deaths averted, industry share, 2027Q1-2045Q4 (end-of-quarter values). Since 10 Dec 2026: wargame v5, Pact typical run that went well (run 4316), written by data/wargame/v5/code/film_export.py; v4 run 34 kept as *_v4.csv.
- wargame_bands_quarterly.csv (v5): s10/s50/s90 across the 1,782 Pact runs that went well + the film run, per series and quarter (feeds motion/src/data/wg4.json).
- wargame_round4_all_series.js: 21 series with s10/s50/s90 bands + no-action twin. 548 KB: extract with a script, never read whole. Ignore `odds`. No solar series exists.

## Real history and external datasets (downloaded 2026-12-08; raw copies in data/raw/)
- metr_time_horizon_p50_v1_1.csv: METR Time Horizon v1.1, p50 horizon (minutes) by model and release date (metr.org/assets/benchmark_results_1_1.yaml). P1-010/011.
- malaria_deaths_world_who.csv: WHO GHO estimated malaria deaths, world, via Our World in Data. P3-020.
- co2_emissions_world_gcp.csv: Global Carbon Project annual CO2, world (t), via OWID. P6-003.
- temperature_anomaly_world.csv: near-surface temperature anomaly, world, via OWID. P6-004/015.
- life_expectancy_world.csv: life expectancy at birth, world, via OWID (UN WPP). P3-039.
- solar_pv_module_price.csv: solar PV module price ($/W), via OWID (IRENA/Nemet). P4-009.
- co2_ppm_mauna_loa_noaa.csv: NOAA GML Mauna Loa annual mean CO2 (ppm). P6-024.
- alaska_pfd_amount_by_year.csv: Alaska Permanent Fund Dividend per person, 1982-2025 (pfd.alaska.gov). P2-045.
- wetbulb_uncompensable_hours_2p0_2p3_land.nc: Kong et al. 2026 (Zenodo 10.5281/zenodo.19898481, GPL-3.0): annual hours of humid heat beyond what the body can compensate, ensemble mean of 15 CMIP6 models, by age group, at 2C and 2.3C (2.3C linearly interpolated between the published 2C and 3C layers). P6-006.
- raw/cse/: IIASA Climate Solutions Explorer v0.4 (Zenodo 10.5281/zenodo.10868066, CC BY 4.0): wet-bulb heatwave events (>=10 days above the local historical 97th percentile) at 1.2-3.5C warming. Alternative for P6-006.
- Not downloadable: IHME causes of death and cervical cancer deaths (non-redistributable on OWID); P3-034/035 need WHO GHE or the IHME results tool.
- co2_emissions_incl_land_use_world_gcp.csv: GCP total CO2 incl. land-use change, world (Gt), via OWID. Same basis as the simulation's net CO2 (42 Gt in 2027). P6-003.

## ilo_employment_by_occupation_world.csv
ILO modelled estimates, ILOSTAT series EMP_2EMP_SEX_OCU_NB (World, both sexes, thousands), fetched 10 Dec 2026 from rplumber.ilo.org. 2026: 3,638.7 million employed; ISCO-08 major groups 1-4 = 24.7% (managers 3.5, professionals 10.5, technicians 5.9, clerks 4.7).

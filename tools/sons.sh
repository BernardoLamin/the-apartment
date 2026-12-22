#!/usr/bin/env bash
# Converte os sons do Meta Open Sound (Oculus Audio Pack, CC BY 4.0; Meta Piano, CC0) para MP3.
# Uso: tools/sons.sh <facebookincubator/Meta-open-sound>
set -euo pipefail
SRC=$1; O="$SRC/corpora/oculus-audio-pack/ogg"; P="$SRC/systems/instruments/meta-piano/ogg"
D="$(dirname "$0")/../public/assets/som"; mkdir -p "$D"
ff() { ffmpeg -nostdin -v error -y "$@"; }
c() { ff -i "$O/$1.ogg" -ac 1 -b:a 80k "$D/$2.mp3" & }
c AMBHome_RoomTone_LOOP_01 amb_apto; c AMBInd_RoomToneMachineRoom_LOOP_01 amb_porao
c DSGNDron_DroneCreepy_OS_01 drone; c DOORKnck_OfficeDoorKnock_OS_01 batida
c DOORWood_FrontDoorOpen_OS_01 porta_abre; c DOORWood_FrontDoorClose_OS_01 porta_fecha
c DOORHdwr_FrontDoorKnob_OS_01 trancada; c MECHLock_DoorUnlockKey_OS_01 destranca; wait
for i in 1 2 3; do c FEETHmn_ShoeWoodWalk_OS_0$i passo_mad$i; c FEETHmn_ShoeConcreteWalk_OS_0$i passo_con$i; done; wait
c METLImpt_CanDrop_OS_01 lata; c OBJKey_KeyDrop_OS_01 chave; c PAPRHndl_PaperCrumple_OS_01 papel
c DRWRWood_DrawerOpen_OS_01 gaveta; c CLOCKTick_ClockCreepyReverb_OS_01 relogio; c WOODFric_CreaksCreepyReverb_OS_01 rangido
c DSGNImpt_ImpactCreepyReverb_OS_01 impacto; c DSGNImpt_ImpactCreepyReverb_OS_02 impacto2; wait
c HMNBrth_FemaleBreathing_OS_01 respira; c CREAMnstr_CreatureCreepyReverb_OS_01 entidade; c VOXLaff_Female01Laugh_OS_01 riso
c UIClick_WoodConfirm_OS_01 ok; c UIClick_WoodBack_OS_01 volta; c UIAlert_WoodError_OS_01 erro
c FGHTImpt_PunchHarder_OS_01 pancada; c VOXMale_Male02Hurt_OS_01 dor; wait
c METLFric_ScratchCreepyReverb_OS_01 arranhao; c MUSCStr_StringsCreepy_OS_01 cordas; c MUSCStngr_LossPiano_OS_01 fim
# capítulos 2 e 3
c ANMLDog_DogBark_OS_01 cachorro; c CHAINMvmt_ChainsCreepy_OS_01 corrente; c DOORMetl_HatchOpen_OS_01 escotilha
c DOORMetl_HatchClose_OS_01 portao; c HMNBrth_MaleBreathing_OS_01 respira_h; c MECHLvr_LeverPull_OS_01 alavanca
c WATRPlmb_ValveTurn_OS_01 valvula; c METLHndl_ElectricBoxOpen_OS_01 caixa_luz; wait
c MECHSwtch_SwitchSmallOn_OS_01 clique; c VOXWhsp_WhispersCreepyReverb_OS_01 sussurros; c METLImpt_HammerAnvil_OS_01 prego
c WOODFric_LargeWoodMetalDrag_OS_01 arrasta; c WOODImpt_LargeWoodDrop_OS_01 madeira; c PAPRRip_PaperTear_OS_01 rasga
c OBJBook_BookOpen_OS_01 pagina; c OBJBag_KnapsackNylonOpen_OS_01 mochila; wait
c VEHDoor_CarDoorClose_OS_01 porta_carro; c AMBForst_ForestBirds_OS_01 passaros; c MUSCStr_StringsCreepy_OS_02 cordas2
c GLASBrk_GlassBottleBreak_OS_01 vidro; c CLOTHMvmt_ClothingMovement_OS_03 pano; wait
l() { ff -i "$O/$1.ogg" -t "$3" -ac 1 -b:a "$4" "$D/$2.mp3" & }  # trechos longos, em loop
l WATRFlow_River_LOOP_01 agua 22 64k; l RAIN_CityRain_LOOP_01 chuva 24 64k; l VEHCar_CarEngineSlow_LOOP_01 carro 12 64k
l DSGNDron_DroneCreepy_OS_02 drone2 40 72k; l MACHMisc_MachineHum_LOOP_01 maquina 20 64k; wait
# chiado de rádio: a chuva bem aguda e achatada
ff -i "$O/RAIN_CityRain_LOOP_01.ogg" -t 8 -af "highpass=f=1800,lowpass=f=5200,volume=2.2,tremolo=f=7:d=0.35" -ac 1 -b:a 64k "$D/chiado.mp3" &
# música do sonho: o órgão tocado de trás para a frente, mais grave
ff -i "$O/MUSCKeyd_PipeOrganCreepy_OS_01.ogg" -af "areverse,asetrate=48000*0.8,aresample=48000,afade=t=in:d=2,volume=0.8" -ac 1 -b:a 96k "$D/mus_sonho.mp3" &
wait
# música do apartamento: piano desafinado montado nota a nota com as amostras do Meta Piano
notas=(A3 C4 E4 Gs3 B3 E4 F3 A3 C4 E3 Gs3 B3 D3 F3 A3 E3); tempos=(0 1500 2900 6000 7600 9000 12200 13700 15000 18300 19800 21400 24500 26000 27500 30500)
des=(1.0 0.986 1.012 0.993 1.0 0.981 1.008 0.99 1.015 1.0 0.984 1.01 0.995 1.013 0.982 1.0)
in=(); fl=""; mix=""
for i in "${!notas[@]}"; do in+=(-i "$P/INSPiano_Vel01_${notas[$i]}_01.ogg")
  fl+="[$i:a]asetrate=48000*${des[$i]}*0.5,aresample=48000,atrim=0:9,afade=t=out:st=5:d=4,adelay=${tempos[$i]}:all=1[n$i];"; mix+="[n$i]"; done
ff "${in[@]}" -filter_complex "${fl}${mix}amix=inputs=${#notas[@]}:normalize=0,lowpass=f=1800,aecho=0.8:0.6:180|340:0.35|0.2,loudnorm=I=-22,apad,atrim=0:38[o]" -map "[o]" -ar 44100 -ac 1 -b:a 96k "$D/mus_apto.mp3"
# lembranças: a mesma técnica, uma oitava acima e com som de fita cassete
piano() { # saída, velocidade, filtro, notas, tempos
  local out=$1 k=$2 fim=$3; read -ra N <<<"$4"; read -ra T <<<"$5"; local e=() f="" m=""
  for i in "${!N[@]}"; do e+=(-i "$P/INSPiano_Vel01_${N[$i]}_01.ogg")
    f+="[$i:a]asetrate=48000*$k,aresample=48000,atrim=0:7,afade=t=out:st=4:d=3,adelay=${T[$i]}:all=1[n$i];"; m+="[n$i]"; done
  ff "${e[@]}" -filter_complex "${f}${m}amix=inputs=${#N[@]}:normalize=0,$fim[o]" -map "[o]" -ar 44100 -ac 1 -b:a 96k "$D/$out.mp3"
}
piano mus_lembranca 0.98 "lowpass=f=2200,vibrato=f=0.7:d=0.12,aecho=0.8:0.5:120|260:0.3|0.2,loudnorm=I=-23,apad,atrim=0:27" \
  "C4 G4 E4 A3 E4 C4 F3 C4 A3 G3 D4 B3 C4 E4 G4 A3 C4 E4 F3 A3 C4 G3" \
  "0 700 1400 3300 4000 4700 6600 7300 8000 9900 10600 11300 13200 13900 14600 16500 17200 17900 19800 20500 21200 23100" &
piano mus_fim 0.5 "lowpass=f=2600,aecho=0.8:0.6:200|420:0.35|0.25,loudnorm=I=-21,apad,atrim=0:36" \
  "A3 E4 C4 F3 C4 A4 C4 G4 E4 G3 D4 B4 A3 E4 C5 F3 C4 A4 C4 E4 G4 C5" \
  "0 900 1800 4400 5300 6200 8800 9700 10600 13200 14100 15000 17600 18500 19400 22000 22900 23800 26400 27300 28200 29600" &
wait
du -sh "$D"

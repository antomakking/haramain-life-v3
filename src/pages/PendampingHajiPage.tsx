import { Tent } from 'lucide-react';
import { PendampingView, type PendampingConfig } from '../components/PendampingView';
import { HAJI_MABRUR, NUSUK_INFO, SETELAH_HAJI, hajiSteps } from '../data/pendampingHaji';
import { UCAPAN_SELESAI } from '../data/pendampingUmrah';

const CONFIG: PendampingConfig = {
  kind: 'haji',
  Icon: Tent,
  steps: (nusuk) => hajiSteps(nusuk ?? 'tamattu'),
  nusukOptions: NUSUK_INFO,
  text: {
    title: 'ph_title',
    sub: 'ph_sub',
    startTitle: 'ph_start_title',
    intro: 'ph_intro',
    duration: 'ph_duration',
    start: 'ph_start',
    doneCount: 'ph_done_count',
    overview: 'ph_overview',
    finishBtn: 'ph_finish_btn',
    statusDone: 'ph_status_done',
    congrats: 'ph_congrats',
    congratsSub: 'ph_congrats_sub',
    resetConfirm: 'ph_reset_confirm',
    again: 'ph_again',
    after: 'ph_after',
  },
  ucapan: UCAPAN_SELESAI,
  keutamaan: HAJI_MABRUR,
  after: SETELAH_HAJI,
  events: { start: 'haji_start', step: 'haji_step_done', done: 'haji_done' },
};

export default function PendampingHajiPage() {
  return <PendampingView cfg={CONFIG} />;
}

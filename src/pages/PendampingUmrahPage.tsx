import { Footprints } from 'lucide-react';
import { PendampingView, type PendampingConfig } from '../components/PendampingView';
import { PENDAMPING_UMRAH, SETELAH_UMRAH, UCAPAN_SELESAI } from '../data/pendampingUmrah';

const CONFIG: PendampingConfig = {
  kind: 'umrah',
  Icon: Footprints,
  steps: () => PENDAMPING_UMRAH,
  text: {
    title: 'pu_title',
    sub: 'pu_sub',
    startTitle: 'pu_start_title',
    intro: 'pu_intro',
    duration: 'pu_duration',
    start: 'pu_start',
    doneCount: 'pu_done_count',
    overview: 'pu_overview',
    finishBtn: 'pu_finish_btn',
    statusDone: 'pu_status_done',
    congrats: 'pu_congrats',
    congratsSub: 'pu_congrats_sub',
    resetConfirm: 'pu_reset_confirm',
    again: 'pu_again',
    after: 'pu_after',
  },
  ucapan: UCAPAN_SELESAI,
  after: SETELAH_UMRAH,
  events: { start: 'umrah_start', step: 'umrah_step_done', done: 'umrah_done' },
};

export default function PendampingUmrahPage() {
  return <PendampingView cfg={CONFIG} />;
}

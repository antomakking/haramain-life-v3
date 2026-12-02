import { NavLink } from 'react-router';

/**
 * Tab berbasis tautan di header gelap, untuk menu yang digabung
 * (mis. Jadwal Kajian | Video Kajian). Pindah tab memakai `replace`
 * agar tombol kembali langsung ke beranda.
 */
export function SectionTabs({ tabs, label }: { tabs: { to: string; label: string }[]; label: string }) {
  return (
    <nav aria-label={label} className="flex gap-1 border-b border-ink-edge">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          replace
          end
          className={({ isActive }) =>
            `-mb-px flex h-10 flex-1 items-center justify-center border-b-2 text-[13px] font-extrabold ${
              isActive ? 'border-gold text-gold' : 'border-transparent text-sub'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

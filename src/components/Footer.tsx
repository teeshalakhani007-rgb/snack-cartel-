import { MEMBERS, type ViewId } from '../config/cartelConfig';
import { buildWhatsAppUrl } from '../utils/orderUtils';

interface FooterProps {
  onNavigate: (view: ViewId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#1A2238]/15 bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] font-semibold text-[#1A2238]">
            The Snack Cartel · Chip chaat · Cotton candy
          </p>

          <div className="flex flex-wrap items-center gap-6 text-[14px] font-semibold">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="text-[#1A2238] hover:text-[#D4540A]"
            >
              Home
            </a>
            <a
              href="#events"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('events');
              }}
              className="text-[#1A2238] hover:text-[#D4540A]"
            >
              Small events
            </a>
            <a
              href="#prebook"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('prebook');
              }}
              className="text-[#1A2238] hover:text-[#D4540A]"
            >
              Flea Mania
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#1A2238]/10 pt-4 text-[14px]">
          <span className="font-bold text-[#1A2238]">WhatsApp orders:</span>
          {MEMBERS.map((member) => (
            <a
              key={member.id}
              href={buildWhatsAppUrl(member.phone, 'Hi Snack Cartel team!')}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#D4540A] underline underline-offset-2 hover:text-[#1A2238]"
            >
              {member.name}: {member.displayPhone}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

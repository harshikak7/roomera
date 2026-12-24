
import { useState } from 'react'
import { Bot, X, ArrowUpRight } from 'lucide-react'

export default function RoomeraGuide() {
  const [open, setOpen] = useState(false)

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <div className="mb-3 w-[min(340px,calc(100vw-40px))] overflow-hidden rounded-2xl border border-[#E8E2D9] bg-white shadow-[0_12px_45px_rgba(28,27,26,0.12)]">
          <div className="flex items-center justify-between bg-charcoal px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FACC15] text-charcoal">
                <Bot size={20} />
              </span>
              <div>
                <p className="text-sm font-bold">Roomera Guide</p>
                <p className="text-[10px] text-white/60">
                  Your student companion
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close guide"
              className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X size={17} />
            </button>
          </div>

          <div className="p-5">
            <div className="mb-4 flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3E6D3] text-charcoal">
                <Bot size={17} />
              </span>
              <div className="rounded-2xl rounded-tl-sm bg-[#F8F5F0] p-3">
                <p className="text-xs leading-5 text-[#5E5C58]">
                  Hey! I'm your Roomera Guide. I'll help you navigate your
                  roommate journey.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#E8E2D9] p-4 text-center">
              <p className="text-xs font-semibold text-charcoal">
                Something helpful is coming.
              </p>
              <p className="mt-1 text-[11px] leading-5 text-[#89847C]">
                Your AI assistant will be available here soon.
              </p>
            </div>
          </div>

          <div className="border-t border-[#E8E2D9] px-5 py-3">
            <p className="text-[10px] text-[#99938A]">
              Roomera Guide · Coming soon
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={open ? 'Close Roomera Guide' : 'Open Roomera Guide'}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal text-[#FACC15] shadow-[0_8px_24px_rgba(28,27,26,0.2)] transition-all duration-200 hover:-translate-y-1 hover:bg-[#302E2B]"
      >
        {open ? <X size={23} /> : <Bot size={25} />}
        {!open && (
          <span className="absolute right-[58px] flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E8E2D9] bg-white px-3 py-2 text-[11px] font-semibold text-charcoal shadow-sm">
            Need help?
            <ArrowUpRight size={13} />
          </span>
        )}
      </button>
    </div>
  )
}

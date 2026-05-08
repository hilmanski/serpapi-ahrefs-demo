import type { YoutubeResponse } from '../actions'

export default function YoutubeResults({ data }: { data: YoutubeResponse }) {
  const videos = data.videos.slice(0, 5)
  if (videos.length === 0) return <p className="text-sm text-zinc-400">No videos.</p>

  return (
    <ol className="space-y-3">
      {videos.map((v, i) => (
        <li key={i}>
          <a
            href={v.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-start gap-3"
          >
            <div className="relative shrink-0">
              {v.thumbnail ? (
                <img src={v.thumbnail} alt="" className="h-14 w-24 rounded-lg object-cover" />
              ) : (
                <div className="h-14 w-24 rounded-lg bg-zinc-200 dark:bg-zinc-700" />
              )}
              {v.length && (
                <span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 py-px text-[10px] text-white">
                  {v.length}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-900 group-hover:text-blue-700 dark:text-zinc-100 dark:group-hover:text-blue-400 line-clamp-2">
                {v.title}
              </p>
              <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                {v.channel && <span>{v.channel}</span>}
                {v.views && <><span>·</span><span>{v.views} views</span></>}
              </div>
            </div>
          </a>
        </li>
      ))}
    </ol>
  )
}

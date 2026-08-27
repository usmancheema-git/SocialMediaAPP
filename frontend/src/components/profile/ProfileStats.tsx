import { cn } from "@/lib/cn";
import { compactCount } from "@/utils/format";

export interface ProfileStatsProps {
  postCount: number;
  followersCount: number;
  followingCount: number;
  className?: string;
}

interface Stat {
  label: string;
  value: number;
}

/**
 * Three stamped stat boxes.
 *
 * These counts come from the backend aggregation. Note that `followersCount` /
 * `followingCount` are computed with `$size`, so they can differ from a stale
 * cached user — always render the profile's own numbers here.
 */
export default function ProfileStats({
  postCount,
  followersCount,
  followingCount,
  className,
}: ProfileStatsProps) {
  const stats: Stat[] = [
    { label: "posts", value: postCount },
    { label: "followers", value: followersCount },
    { label: "following", value: followingCount },
  ];

  return (
    <dl className={cn("flex flex-wrap gap-2", className)}>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex min-w-20 flex-col items-center rounded-paper border-2 border-ink bg-paper-light px-3 py-1.5 shadow-hard-xs"
        >
          <dd className="font-display text-lg font-bold leading-tight text-ink tabular-nums">
            {compactCount(stat.value)}
          </dd>
          <dt className="font-mono text-[0.625rem] uppercase tracking-widest text-bark-muted">
            {stat.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}

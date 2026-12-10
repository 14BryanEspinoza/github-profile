import { MapPin, UserPlus, Users } from 'lucide-react';
import type { GitHubUser } from '@/models/user';

interface Props {
  userData: GitHubUser;
}

const Badged = ({ userData }: Props) => {
  const displayName = userData.name ?? userData.login;

  return (
    <section
      aria-label="Profile summary"
      className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
    >
      <img
        className="h-24 w-24 rounded-2xl object-cover shadow-xl ring-4 ring-surface md:h-28 md:w-28"
        src={userData.avatarUrl}
        alt={`${displayName} avatar`}
        width={112}
        height={112}
        loading="lazy"
        decoding="async"
      />
      <dl className="grid grid-cols-1 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-surface-muted/70 backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="flex items-center gap-3 px-5 py-3">
          <Users aria-hidden="true" className="h-4 w-4 text-gray-400" />
          <div>
            <dt className="text-xs tracking-wide text-gray-400 uppercase">
              Followers
            </dt>
            <dd className="text-lg font-semibold">{userData.followers}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3 px-5 py-3">
          <UserPlus aria-hidden="true" className="h-4 w-4 text-gray-400" />
          <div>
            <dt className="text-xs tracking-wide text-gray-400 uppercase">
              Following
            </dt>
            <dd className="text-lg font-semibold">{userData.following}</dd>
          </div>
        </div>
        <div className="flex items-center gap-3 px-5 py-3">
          <MapPin aria-hidden="true" className="h-4 w-4 text-gray-400" />
          <div className="min-w-0">
            <dt className="text-xs tracking-wide text-gray-400 uppercase">
              Location
            </dt>
            <dd className="truncate text-lg font-semibold">
              {userData.location ?? 'Not available'}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  );
};

export default Badged;

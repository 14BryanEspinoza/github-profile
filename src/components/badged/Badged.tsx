import type { GitHubUser } from '@/models/user';

interface Props {
  userData: GitHubUser;
}

const Badged = ({ userData }: Props) => {
  const displayName = userData.name ?? userData.login;

  return (
    <section
      aria-label="Profile summary"
      className="bg-surface p-6 text-white md:flex md:items-start md:justify-between md:px-12 md:pb-0"
    >
      <div className="relative top-[-60px] left-0 h-20 w-20 overflow-hidden rounded-md bg-surface p-2 md:h-24 md:w-24">
        <img
          className="h-full w-full rounded-sm object-cover"
          src={userData.avatarUrl}
          alt={`${displayName} avatar`}
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
        />
      </div>
      <dl className="flex flex-col gap-2 md:flex-row md:gap-4">
        <div className="flex w-fit gap-2 rounded-sm bg-surface-muted px-4 py-2">
          <dt>Followers</dt>
          <dd>{userData.followers}</dd>
        </div>
        <div className="flex w-fit gap-2 rounded-sm bg-surface-muted px-4 py-2">
          <dt>Following</dt>
          <dd>{userData.following}</dd>
        </div>
        <div className="flex w-fit gap-2 rounded-sm bg-surface-muted px-4 py-2">
          <dt>Location</dt>
          <dd>{userData.location ?? 'Not available'}</dd>
        </div>
      </dl>
    </section>
  );
};

export default Badged;

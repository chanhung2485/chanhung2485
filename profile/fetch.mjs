import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OUTPUT_PATH = path.join(__dirname, 'data', 'github.json');
const GRAPHQL_ENDPOINT = 'https://api.github.com/graphql';

const PROFILE_QUERY = `
query ($login: String!) {
  user(login: $login) {
    followers {
      totalCount
    }
    pullRequests {
      totalCount
    }
    issues {
      totalCount
    }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}
`;

const REPOS_QUERY = `
query ($login: String!, $cursor: String) {
  user(login: $login) {
    repositories(
      first: 100
      after: $cursor
      ownerAffiliations: OWNER
      privacy: PUBLIC
      orderBy: { field: UPDATED_AT, direction: DESC }
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        name
        isFork
        stargazerCount
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}
`;

async function graphql(token, username, query, variables) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub GraphQL HTTP ${response.status}: ${body.slice(0, 300)}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    const messages = payload.errors.map((e) => e.message).join('; ');
    throw new Error(`GitHub GraphQL error: ${messages}`);
  }
  return payload.data;
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('GITHUB_TOKEN is not set. Skipping GitHub API fetch (render will use sample data if no cached data exists).');
    process.exit(0);
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username?.trim();
  if (!username) {
    throw new Error('profile/config.json is missing "username".');
  }

  const profileData = await graphql(token, username, PROFILE_QUERY, { login: username });
  const user = profileData?.user;
  if (!user) {
    throw new Error(`GitHub user "${username}" not found.`);
  }

  let stars = 0;
  const languageTotals = new Map();
  let cursor = null;
  let pages = 0;

  while (pages < 20) {
    pages += 1;
    const repoData = await graphql(token, username, REPOS_QUERY, { login: username, cursor });
    const connection = repoData?.user?.repositories;
    if (!connection) break;

    for (const repo of connection.nodes ?? []) {
      stars += repo.stargazerCount ?? 0;
      if (repo.isFork) continue;
      for (const edge of repo.languages?.edges ?? []) {
        const langName = edge?.node?.name;
        if (!langName || !edge.size) continue;
        const prev = languageTotals.get(langName);
        languageTotals.set(langName, {
          name: langName,
          color: edge.node.color || prev?.color || '#888888',
          bytes: (prev?.bytes ?? 0) + edge.size,
        });
      }
    }

    if (!connection.pageInfo?.hasNextPage) break;
    cursor = connection.pageInfo.endCursor;
  }

  const languages = [...languageTotals.values()].sort((a, b) => b.bytes - a.bytes);
  const calendar = user.contributionsCollection.contributionCalendar;

  const output = {
    fetchedAt: new Date().toISOString(),
    username,
    stats: {
      commits: user.contributionsCollection.totalCommitContributions ?? 0,
      prs: user.pullRequests.totalCount ?? 0,
      issues: user.issues.totalCount ?? 0,
      stars,
      repos: user.repositories.totalCount ?? 0,
      followers: user.followers.totalCount ?? 0,
    },
    languages,
    calendar: {
      totalContributions: calendar.totalContributions ?? 0,
      weeks: (calendar.weeks ?? []).map((week) =>
        (week.contributionDays ?? []).map((day) => ({
          date: day.date,
          count: day.contributionCount ?? 0,
        })),
      ),
    },
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(
    `Fetched GitHub data for @${username}: ${output.stats.commits} commits, ${output.stats.prs} PRs, ${output.stats.issues} issues, ${output.stats.stars} stars, ${output.stats.repos} repos, ${output.stats.followers} followers, ${output.calendar.totalContributions} yearly contributions.`,
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

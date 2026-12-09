
import axios from "axios";

const github = axios.create({
  baseURL: "https://api.github.com",
  headers: {
    Accept: "application/vnd.github+json"
  }
});

export const parseRepoUrl = (url) => {
  const match = url.trim().match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/
  );

  if (!match) {
    throw new Error("Enter a valid GitHub repository URL.");
  }

  return {
    owner: match[1],
    repo: match[2].replace(/\.git$/, "")
  };
};

export const getRepoDetails = async (owner, repo) => {
  const { data } = await github.get(`/repos/${owner}/${repo}`);
  return data;
};

export const getRepoIssues = async (owner, repo) => {
  const { data } = await github.get(`/repos/${owner}/${repo}/issues`, {
    params: {
      state: "open",
      per_page: 100
    }
  });

  return data.filter((issue) => !issue.pull_request);
};

export const getRepositoryTree = async (owner, repo, branch) => {
  const { data } = await github.get(
    `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}`,
    {
      params: {
        recursive: 1
      }
    }
  );

  return data.tree.filter((file) => file.type === "blob");
};

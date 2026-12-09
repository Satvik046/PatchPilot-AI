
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


export const rankRelevantFiles = (files, issue) => {
  const ignoredFolders = [
    "node_modules",
    "dist",
    "build",
    "coverage",
    ".git",
    ".next",
    "vendor",
    "public"
  ];

  const ignoredExtensions = [
    ".png", ".jpg", ".jpeg", ".gif", ".svg",
    ".ico", ".webp", ".mp4", ".mp3",
    ".pdf", ".zip", ".exe", ".dll",
    ".woff", ".woff2", ".ttf", ".eot",
    ".lock"
  ];

  const stopWords = [
    "the", "and", "for", "with", "this", "that",
    "from", "have", "has", "was", "are", "not",
    "but", "when", "where", "what", "why", "how",
    "issue", "error", "bug", "please", "would",
    "could", "should", "into", "there", "their"
  ];

  const keywords = `${issue.title} ${issue.body || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.includes(word));

  const filteredFiles = files.filter(file => {
    const path = file.path.toLowerCase();
    const parts = path.split("/");
    const extension = path.substring(path.lastIndexOf("."));

    if (ignoredFolders.some(folder => parts.includes(folder))) {
      return false;
    }

    if (ignoredExtensions.includes(extension)) {
      return false;
    }

    if (file.size > 500000) {
      return false;
    }

    return true;
  });

  return filteredFiles
    .map(file => {
      const path = file.path.toLowerCase();
      let score = 0;

      keywords.forEach(word => {
        if (path.includes(word)) {
          score += 2;
        }

        const filename = path.split("/").pop();

        if (filename.includes(word)) {
          score += 3;
        }
      });

      if (/\.(js|jsx|ts|tsx|py|java|cpp|c|go|rs)$/.test(path)) {
        score += 1;
      }

      return { ...file, relevanceScore: score };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
};


export const getFileContent = async (owner, repo, path, branch) => {
  const { data } = await github.get(
    `/repos/${owner}/${repo}/contents/${path}`,
    {
      params: {
        ref: branch
      }
    }
  );

  if (data.encoding !== "base64") {
    throw new Error("Unsupported file encoding.");
  }

  return decodeURIComponent(
    Array.from(
      atob(data.content.replace(/\s/g, ""))
    )
      .map(char => "%" + char.charCodeAt(0).toString(16).padStart(2, "0"))
      .join("")
  );
};

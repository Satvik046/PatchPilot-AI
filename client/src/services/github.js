
import api from "./api";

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
  const { data } = await api.get(
    `/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  );

  return data.data;
};

export const getRepoIssues = async (owner, repo) => {
  const { data } = await api.get(
    `/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues`
  );

  return data.data;
};

export const getRepositoryTree = async (owner, repo, branch) => {
  const { data } = await api.get(
    `/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/tree/${encodeURIComponent(branch)}`
  );

  return data.data;
};


export const rankRelevantFiles = (files, issue) => {
  const ignoredFolders = [
    "node_modules",
    "dist",
    "build",
    "coverage",
    ".git",
    ".next",
    "vendor"
  ];

  const ignoredExtensions = [
    ".png", ".jpg", ".jpeg", ".gif", ".svg",
    ".ico", ".webp", ".mp4", ".mp3", ".pdf",
    ".zip", ".exe", ".dll", ".woff", ".woff2",
    ".ttf", ".eot", ".lock"
  ];

  const stopWords = [
    "the", "and", "for", "with", "this", "that",
    "from", "have", "has", "was", "are", "not",
    "but", "when", "where", "what", "why", "how",
    "issue", "error", "bug", "please", "would",
    "could", "should", "into", "there", "their"
  ];

  const text = `${issue.title} ${issue.body || ""}`
    .toLowerCase();

  const keywords = text
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.includes(word));

  const extensions = [
    ".js", ".jsx", ".ts", ".tsx",
    ".py", ".java", ".cpp", ".c",
    ".go", ".rs", ".html", ".css",
    ".scss", ".json"
  ];

  return files
    .filter(file => {
      const path = file.path.toLowerCase();
      const parts = path.split("/");
      const extension = path.substring(path.lastIndexOf("."));

      return (
        !ignoredFolders.some(folder => parts.includes(folder)) &&
        !ignoredExtensions.includes(extension) &&
        file.size <= 500000 &&
        file.type === "blob"
      );
    })
    .map(file => {
      const path = file.path.toLowerCase();
      const filename = path.split("/").pop();

      let score = 0;

      keywords.forEach(word => {
        if (path.includes(word)) score += 3;
        if (filename.includes(word)) score += 5;
      });

      if (extensions.some(ext => path.endsWith(ext))) {
        score += 2;
      }

      if (
        /(^|\/)(index|app|server|main|router|routes|controller|service|api)\.(js|jsx|ts|tsx)$/.test(path)
      ) {
        score += 3;
      }

      if (path.includes("test") || path.includes("spec")) {
        score += 1;
      }

      return {
        ...file,
        relevanceScore: score
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore);
};


export const getFileContent = async (owner, repo, path, branch) => {
  const { data } = await api.get(
    `/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/file`,
    {
      params: { path, branch }
    }
  );

  return data.data;
};

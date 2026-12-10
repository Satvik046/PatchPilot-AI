
const GITHUB_API = "https://api.github.com";

const githubRequest = async (path) => {
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
        throw new Error("GitHub token is not configured.");
    }

    const response = await fetch(`${GITHUB_API}${path}`, {
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${token}`,
            "X-GitHub-Api-Version": "2022-11-28"
        }
    });

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(
            data.message || "GitHub API request failed."
        );

        error.status = response.status;
        throw error;
    }

    return data;
};

export const getRepoDetails = (owner, repo) =>
    githubRequest(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);

export const getRepoIssues = async (owner, repo) => {
    const data = await githubRequest(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?state=open&per_page=100`
    );

    return data.filter(issue => !issue.pull_request);
};

export const getRepositoryTree = async (owner, repo, branch) => {
    const path = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`;

    const data = await githubRequest(path);

    return data.tree.filter(file => file.type === "blob");
};

export const getFileContent = async (owner, repo, path, branch) => {
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");

    const data = await githubRequest(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`
    );

    if (data.encoding !== "base64") {
        throw new Error("Unsupported file encoding.");
    }

    return Buffer.from(data.content.replace(/\s/g, ""), "base64").toString("utf8");
};

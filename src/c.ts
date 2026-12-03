const getPositionalArgs = (tokens: string[]) =>
  tokens.slice(1).filter((token) => !token.startsWith("-"));

// "server-console-parasut-dev-deployment-54d664d6f4-vwf8g" (namespace "server") -> "console"
const getRoleDisplayName = (name: string, namespace: string) =>
  name.replace(new RegExp(`^${namespace}-`, "i"), "").replace(/-parasut.*/i, "");

// Pod names end in a random 5-char suffix (".../...-vwf8g"); it tells replicas of a role apart.
const getPodSuffix = (name: string) => name.slice(-5);

// inshellisense shows only `${icon} ${name}` per row (it ignores `displayName`, and maps
// fig://icon URLs only when useNerdFont is on), so labels and icons go straight into
// `name` / `icon` as plain text and emoji.
const CONTEXTS: { name: string; icon: string }[] = [
  { name: "dev", icon: "🟢" },
  { name: "staging", icon: "🟡" },
  { name: "a-parasut", icon: "🔴" },
];

// inshellisense swaps a missing/ASCII icon for a default emoji (📦, 🔗, 💲) but prints any
// non-Latin-1 icon verbatim, so a zero-width space is the only way to show no icon.
const NO_ICON = "​";

const NAMESPACES = [
  "server",
  "edocbroker",
  "banksync",
  "billing",
  "hookah",
  "postoffice",
];

const pods: Fig.Generator = {
  script: (tokens) => {
    const [context, namespace] = getPositionalArgs(tokens);
    return [
      "kubectl",
      "get",
      "pods",
      "-n",
      `parasut-${namespace}`,
      "--context",
      context,
      "--no-headers",
    ];
  },
  postProcess: (output, tokens) => {
    const [context, namespace] = getPositionalArgs(tokens);
    const showAll = tokens.includes("--all") || tokens.includes("-a");
    // The typed "c dev billing ..." line must be erased so the insertValue becomes a standalone
    // shell command. Ctrl+U (zsh kill-whole-line) clears it whatever its length; counting
    // characters from `tokens` breaks in inshellisense, which omits Fig's trailing "" token and
    // reuses generator results across keystrokes.
    const clearLine = "\x15";

    // Lines look like "NAME READY STATUS RESTARTS AGE"; RESTARTS may contain spaces
    // ("3 (2d ago)"), so AGE is read from the end of the line.
    return output
      .split("\n")
      .map((line) => line.trim().split(/\s+/))
      .filter((columns) => columns.length >= 5)
      .map((columns) => ({
        pod: columns[0],
        ready: columns[1],
        status: columns[2],
        age: columns[columns.length - 1],
      }))
      .filter(({ pod }) => showAll || /console/i.test(pod))
      .map(({ pod, ready, status, age }, index) => ({
        name: `${String(index + 1).padStart(2)}. ${getRoleDisplayName(pod, namespace)} · ${getPodSuffix(pod)}`,
        icon: NO_ICON,
        description: `${status} · ${ready} ready · ${age} — ${pod}`,
        insertValue: `${clearLine}kubectl exec ${pod} -it -n parasut-${namespace} --context ${context} -- sh\n`,
      }));
  },
};

const namespaceSubcommands: Fig.Subcommand[] = NAMESPACES.map((name) => ({
  name,
  icon: NO_ICON,
  description: "Namespace",
  options: [
    {
      name: ["--all", "-a"],
      icon: NO_ICON,
      description: "List every pod in the namespace instead of only console pods",
    },
  ],
  args: {
    name: "Pod",
    description: "Pod to connect to",
    // Rows start with an index (" 1. console · v594g"), so match anywhere in the name:
    // typing "con", "v594" or "3" all filter the list.
    filterStrategy: "fuzzy",
    generators: pods,
  },
}));

const contextSubcommands: Fig.Subcommand[] = CONTEXTS.map(({ name, icon }) => ({
  name,
  icon,
  description: "Kubernetes context",
  subcommands: namespaceSubcommands,
}));

const completionSpec: Fig.Spec = {
  name: "c",
  description: "Connect to a pod's shell (pick context, namespace, then pod)",
  subcommands: contextSubcommands,
};

export default completionSpec;

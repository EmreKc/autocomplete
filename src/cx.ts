const getPositionalArgs = (tokens: string[]) =>
  tokens.slice(1).filter((token) => !token.startsWith("-"));

// "server-console-parasut-dev-deployment-54d664d6f4-vwf8g" (namespace "server") -> "console"
const getRoleDisplayName = (name: string, namespace: string) =>
  name.replace(new RegExp(`^${namespace}-`, "i"), "").replace(/-parasut.*/i, "");

const CONTEXTS = ["dev", "staging", "a-parasut"];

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
      "--output=name",
    ];
  },
  postProcess: (output, tokens) => {
    const [context, namespace] = getPositionalArgs(tokens);
    const showAll = tokens.includes("--all") || tokens.includes("-a");
    // Everything typed before the pod token (e.g. "cx dev billing ") must be erased so the
    // insertValue becomes a standalone shell command instead of trailing "cx ...".
    const backspaces = "\b".repeat(tokens.slice(0, -1).join(" ").length + 1);

    return output
      .split("\n")
      .filter(Boolean)
      .map((line) => line.replace(/^pod\//i, ""))
      .filter((name) => showAll || /console/i.test(name))
      .map((name) => ({
        name,
        displayName: getRoleDisplayName(name, namespace),
        icon: "fig://icon?type=command",
        description: "Pod",
        insertValue: `${backspaces}kubectl exec ${name} -it -n parasut-${namespace} --context ${context} -- sh\n`,
      }));
  },
};

const namespaceSubcommands: Fig.Subcommand[] = NAMESPACES.map((name) => ({
  name,
  icon: "fig://icon?type=folder",
  description: "Namespace",
  options: [
    {
      name: ["--all", "-a"],
      description: "List every pod in the namespace instead of only console pods",
    },
  ],
  args: {
    name: "Pod",
    description: "Pod to connect to",
    generators: pods,
  },
}));

const contextSubcommands: Fig.Subcommand[] = CONTEXTS.map((name) => ({
  name,
  icon: "fig://icon?type=kubernetes",
  description: "Kubernetes context",
  subcommands: namespaceSubcommands,
}));

const completionSpec: Fig.Spec = {
  name: "cx",
  description: "Connect to a pod's shell (pick context, namespace, then pod)",
  subcommands: contextSubcommands,
};

export default completionSpec;

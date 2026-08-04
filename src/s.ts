const completionSpec: Fig.Spec = {
  name: "s",
  description: "Backend shortcuts",
  additionalSuggestions: [
    {
      icon: "fig://icon?type=command",
      name: "Server server (foreman)",
      priority: 100,
      insertValue:
        "\b\bcd ~/parasut/server/ && foreman start -f Procfile.dev\n",
      description: "Start server foreman",
    },
    {
      icon: "fig://icon?type=command",
      name: "Server server",
      priority: 100,
      insertValue: "\b\bcd ~/parasut/server/ && rails server\n",
      description: "Start server foreman",
    },
    {
      icon: "fig://icon?type=command",
      name: "Billing server",
      priority: 100,
      insertValue: "\b\bcd ~/parasut/billing/ && rails server -p 4002\n",
      description: "Start billing",
    },
    {
      icon: "fig://icon?type=command",
      name: "Broker server",
      priority: 100,
      insertValue: "\b\bcd ~/parasut/e-doc-broker/ && rails server -p 5002\n",
      description: "Start broker",
    },
    {
      icon: "fig://icon?type=command",
      name: "Broker server (foreman)",
      priority: 100,
      insertValue:
        "\b\bcd ~/parasut/e-doc-broker/ && foreman start -f Procfile.dev\n",
      description: "Start broker",
    },
  ],
};
export default completionSpec;

{ pkgs, ... }: {
  channel = "stable-24.05";
  packages = [
    pkgs.nodejs_20
    pkgs.nodePackages.npm
  ];
  idx = {
    extensions = [];
    previews = {
      enable = true;
      previews = {
        web = {
          command = ["npm" "run" "dev" "--" "--port" "$PORT"];
          cwd = "frontend";
          manager = "web";
        };
      };
    };
    workspace = {
      onCreate = {
        install = "cd frontend && npm install";
      };
      onStart = {
        dev = "cd frontend && npm run dev";
      };
    };
  };
}

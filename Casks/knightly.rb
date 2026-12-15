cask "knightly" do
  version "3.17.0"
  arch arm: "-arm64", intel: ""
  sha256 arm:   "3fdcd304bc7cb3f6ef236310f070a92bc27ee467126efa17e1a043dbf1873a1a",
         intel: "3cb343b39b6a90a65869c5a78fc2a21a1fc9abdc5a2f97621097c885c0f61bc1"

  url "https://github.com/sansbeep/knightly-releases/releases/download/v#{version}/Knightly-#{version}#{arch}-mac.zip"
  name "Knightly"
  desc "Learn chess with lessons, puzzles, a coach, openings and online play"
  homepage "https://github.com/sansbeep/knightly-releases"

  depends_on macos: ">= :big_sur"

  app "Knightly.app"

  # Knightly is not signed with an Apple Developer ID, so macOS would show an "unidentified developer" warning.
  # This clears the download flag from the installed copy only.
  postflight do
    system_command "/usr/bin/xattr",
                   args: ["-dr", "com.apple.quarantine", "#{appdir}/Knightly.app"],
                   sudo: false
  end

  zap trash: [
    "~/Library/Application Support/Knightly",
    "~/Library/Preferences/com.knightly.chess.plist",
    "~/Library/Saved Application State/com.knightly.chess.savedState",
  ]

  caveats <<~EOS
    Knightly is unsigned, so Homebrew cannot update it silently the way it does signed apps.
    Update with:  brew upgrade --cask knightly
  EOS
end

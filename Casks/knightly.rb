cask "knightly" do
  version "3.25.0"
  arch arm: "-arm64", intel: ""
  sha256 arm:   "43196c83d974214f047a5300f5fa0dbc6840f1cee25bde2530cd8cebcc79af71",
         intel: "dc72a61287746a1494cafb79cb93d65b16d2776770b624a829784bed25c46c43"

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

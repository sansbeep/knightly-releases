cask "knightly" do
  version "3.10.0"
  arch arm: "-arm64", intel: ""
  sha256 arm:   "0ada84c5f0008fbc7c7c0e268a3fe89c519e67d4b825c6582bc43d7574874091",
         intel: "af73613197cf9077283680cede330806dd5e596a6fe65758376f590eab032958"

  url "https://github.com.knightly.chess-releases/releases/download/v#{version}/Knightly-#{version}#{arch}-mac.zip"
  name "Knightly"
  desc "Learn chess with lessons, puzzles, a coach, openings and online play"
  homepage "https://github.com.knightly.chess-releases"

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

cask "knightly" do
  version "3.20.0"
  arch arm: "-arm64", intel: ""
  sha256 arm:   "e4e22e5ff816f7bdaa026997138de4af695160ed8732f60436befe517dd92922",
         intel: "7682787fed98a66e3ee1e2ba4c1e1f0302913a7b378d7206cf8fceddf7526719"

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

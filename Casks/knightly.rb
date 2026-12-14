cask "knightly" do
  version "3.11.0"
  arch arm: "-arm64", intel: ""
  sha256 arm:   "69059cd7b5fbfd067ee2d98be3933e92b7104b0069f6c5dcffc595cb2aff8bac",
         intel: "32a339dbfebed1c131c0a339747060c7be2e96786604d3d7d67ff18dbcdbe213"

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

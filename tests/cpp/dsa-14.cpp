#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

bool operator==(const Window& a, const Window& b) { return a.start == b.start && a.end == b.end; }

// Joins any two windows that share a point until no such pair is left.
std::vector<Window> bruteForce(std::vector<Window> windows) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (std::size_t i = 0; i < windows.size() && !changed; ++i) {
            for (std::size_t j = i + 1; j < windows.size() && !changed; ++j) {
                if (windows[i].start > windows[j].end || windows[j].start > windows[i].end) continue;
                windows[i] = {std::min(windows[i].start, windows[j].start), std::max(windows[i].end, windows[j].end)};
                windows.erase(windows.begin() + static_cast<std::ptrdiff_t>(j));
                changed = true;
            }
        }
    }
    std::sort(windows.begin(), windows.end(), [](const Window& a, const Window& b) { return a.start < b.start; });
    return windows;
}

int main() {
    Random random(14);
    for (int round = 0; round < 4000; ++round) {
        std::vector<Window> windows(random.between(0, 8));
        for (Window& window : windows) {
            window.start = random.between(-5, 25);
            window.end = window.start + random.between(0, 5);
        }
        CHECK(mergeWindows(windows) == bruteForce(windows));
    }
    CHECK(mergeWindows({}).empty());
    CHECK((mergeWindows({{1, 3}, {3, 4}}) == std::vector<Window>{{1, 4}}));
    CHECK((mergeWindows({{1, 3}, {4, 5}}) == std::vector<Window>{{1, 3}, {4, 5}}));
    CHECK((mergeWindows({{6, 12}, {7, 9}}) == std::vector<Window>{{6, 12}}));
    CHECK((mergeWindows({{2, 2}, {2, 2}}) == std::vector<Window>{{2, 2}}));
}

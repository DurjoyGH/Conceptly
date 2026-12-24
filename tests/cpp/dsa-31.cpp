#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

using Grid = std::vector<std::vector<int>>;

// Plays the rules literally: every minute, build the next grid from the current one.
int simulate(Grid grid) {
    const auto at = [](const Grid& from, int row, int column) {
        const bool inside = row >= 0 && row < static_cast<int>(from.size()) && column >= 0 &&
                            column < static_cast<int>(from[0].size());
        return inside ? from[row][column] : 0;
    };
    for (int minute = 0;; ++minute) {
        bool anyHealthy = false;
        Grid next = grid;
        for (int row = 0; row < static_cast<int>(grid.size()); ++row) {
            for (int column = 0; column < static_cast<int>(grid[0].size()); ++column) {
                if (grid[row][column] != 1) continue;
                anyHealthy = true;
                if (at(grid, row - 1, column) == 2 || at(grid, row + 1, column) == 2 ||
                    at(grid, row, column - 1) == 2 || at(grid, row, column + 1) == 2) {
                    next[row][column] = 2;
                }
            }
        }
        if (!anyHealthy) return minute;
        if (next == grid) return -1;
        grid = next;
    }
}

int main() {
    Random random(31);
    int reachable = 0;
    for (int round = 0; round < 5000; ++round) {
        const int rows = random.between(1, 5);
        const int columns = random.between(1, 5);
        Grid grid(rows, std::vector<int>(columns));
        for (auto& row : grid) {
            for (int& slot : row) {
                const int roll = random.between(0, 9);
                slot = roll < 2 ? 0 : (roll < 9 ? 1 : 2);
            }
        }
        const int expected = simulate(grid);
        CHECK(minutesUntilAllInfected(grid) == expected);
        if (expected > 0) ++reachable;
    }
    CHECK(reachable > 500);

    CHECK(minutesUntilAllInfected({}) == 0);
    CHECK(minutesUntilAllInfected({{}}) == 0);
    CHECK(minutesUntilAllInfected({{0}}) == 0);
    CHECK(minutesUntilAllInfected({{0, 2}}) == 0);
    CHECK(minutesUntilAllInfected({{1, 1}}) == -1);
    CHECK(minutesUntilAllInfected({{2, 0}, {0, 1}}) == -1);
    CHECK(minutesUntilAllInfected({{2, 1, 1, 1, 2}}) == 2);
}

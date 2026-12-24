#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

#include <numeric>

/** Counts islands by joining neighbors into sets, a different method from the solution's search. */
int countWithSets(const Grid& grid) {
    const int rows = static_cast<int>(grid.size());
    const int cols = static_cast<int>(grid[0].size());
    std::vector<int> leader(rows * cols);
    std::iota(leader.begin(), leader.end(), 0);
    const auto find = [&](int cell) {
        while (leader[cell] != cell) cell = leader[cell];
        return cell;
    };
    for (int row = 0; row < rows; ++row) {
        for (int col = 0; col < cols; ++col) {
            if (grid[row][col] == 0) continue;
            const int cell = row * cols + col;
            if (row > 0 && grid[row - 1][col] == 1) leader[find(cell)] = find(cell - cols);
            if (col > 0 && grid[row][col - 1] == 1) leader[find(cell)] = find(cell - 1);
        }
    }
    int count = 0;
    for (int cell = 0; cell < rows * cols; ++cell) {
        if (grid[cell / cols][cell % cols] == 1 && leader[cell] == cell) ++count;
    }
    return count;
}

int main() {
    Random random(23);
    for (int round = 0; round < 3000; ++round) {
        const int cols = random.between(1, 7);
        Grid grid(random.between(1, 7));
        for (auto& row : grid) row = random.ints(cols, 0, 1);
        const Grid before = grid;
        CHECK(countIslands(grid) == countWithSets(grid));
        CHECK(grid == before);
    }

    CHECK(countIslands({}) == 0);
    CHECK(countIslands({{}}) == 0);
    CHECK(countIslands({{0}}) == 0);
    CHECK(countIslands({{1, 0}, {0, 1}}) == 2);
    CHECK(countIslands(Grid(300, std::vector<int>(300, 1))) == 1);

    Grid board(300, std::vector<int>(300, 0));
    for (int row = 0; row < 300; ++row) {
        for (int col = 0; col < 300; ++col) board[row][col] = (row + col) % 2;
    }
    CHECK(countIslands(board) == 45000);
}

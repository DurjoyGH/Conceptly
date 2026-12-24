#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Checks every run.
int bruteForce(const std::vector<long long>& values, long long threshold) {
    const int n = static_cast<int>(values.size());
    int best = 0;
    for (int from = 0; from < n; ++from) {
        long long sum = 0;
        for (int to = from; to < n; ++to) {
            sum += values[to];
            const int length = to - from + 1;
            if (sum >= threshold && (best == 0 || length < best)) best = length;
        }
    }
    return best;
}

int main() {
    Random random(12);
    for (int round = 0; round < 5000; ++round) {
        const std::vector<int> raw = random.ints(random.between(0, 10), 0, 9);
        const std::vector<long long> counts(raw.begin(), raw.end());
        const int threshold = random.between(-2, 40);
        CHECK(shortestRun(counts, threshold) == bruteForce(counts, threshold));
        CHECK(shortestRunAnySign(counts, threshold) == bruteForce(counts, threshold));

        const std::vector<int> mixed = random.ints(random.between(0, 10), -9, 9);
        const std::vector<long long> values(mixed.begin(), mixed.end());
        CHECK(shortestRunAnySign(values, threshold) == bruteForce(values, threshold));
    }
    CHECK(shortestRun({}, 7) == 0);
    CHECK(shortestRun({1, 2}, 7) == 0);
    CHECK(shortestRun({3, 9}, 7) == 1);
    CHECK(shortestRun({3, 9}, 0) == 1);
    CHECK(shortestRun(std::vector<long long>(100000, 1000000), 100000000000LL) == 100000);
    // The answer explains that the window version misses this one.
    CHECK(shortestRun({4, -2, 3, 4}, 7) == 4);
    CHECK(shortestRunAnySign({4, -2, 3, 4}, 7) == 2);
}

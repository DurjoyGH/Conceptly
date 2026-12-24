#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Tries every subset and keeps the largest one without a conflict.
int bruteForce(const std::vector<Meeting>& meetings) {
    const int n = static_cast<int>(meetings.size());
    int mostAccepted = 0;
    for (int subset = 0; subset < (1 << n); ++subset) {
        bool valid = true;
        int accepted = 0;
        for (int i = 0; i < n && valid; ++i) {
            if ((subset >> i & 1) == 0) continue;
            ++accepted;
            for (int j = 0; j < i && valid; ++j) {
                if ((subset >> j & 1) == 0) continue;
                valid = meetings[i].end <= meetings[j].start || meetings[j].end <= meetings[i].start;
            }
        }
        if (valid) mostAccepted = std::max(mostAccepted, accepted);
    }
    return n - mostAccepted;
}

int main() {
    Random random(34);
    for (int round = 0; round < 4000; ++round) {
        // Lengths start at 0, so touching and zero-length meetings both appear.
        std::vector<Meeting> meetings(random.between(0, 8));
        for (Meeting& meeting : meetings) {
            meeting.start = random.between(-6, 8);
            meeting.end = meeting.start + random.between(0, 6);
        }
        CHECK(minRejected(meetings) == bruteForce(meetings));
    }

    CHECK(minRejected({}) == 0);
    CHECK(minRejected({{1, 2}, {1, 2}}) == 1);
    CHECK(minRejected({{5, 5}, {3, 5}}) == 0);
    CHECK(minRejected({{1, 9}, {2, 4}, {5, 7}}) == 1);
    CHECK(minRejected({{1, 5}, {4, 6}, {5, 9}}) == 1);

    std::vector<Meeting> chain;
    for (int i = 100000; i > 0; --i) chain.push_back({i, i + 1});
    CHECK(minRejected(chain) == 0);
}

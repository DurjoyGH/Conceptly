#include "check.hpp"
#define main solution_main
#include SOLUTION
#undef main

// Joins the streams in order and sorts. stable_sort keeps equal timestamps in that order.
Stream joinAndSort(const std::vector<Stream>& streams) {
    Stream all;
    for (const Stream& stream : streams) all.insert(all.end(), stream.begin(), stream.end());
    std::stable_sort(all.begin(), all.end(),
                     [](const LogEntry& a, const LogEntry& b) { return a.timestamp < b.timestamp; });
    return all;
}

bool same(const Stream& a, const Stream& b) {
    return std::equal(a.begin(), a.end(), b.begin(), b.end(), [](const LogEntry& x, const LogEntry& y) {
        return x.timestamp == y.timestamp && x.message == y.message;
    });
}

int main() {
    Random random(33);
    for (int round = 0; round < 2000; ++round) {
        std::vector<Stream> streams(random.between(0, 6));
        for (std::size_t s = 0; s < streams.size(); ++s) {
            std::vector<int> times = random.ints(random.between(0, 6), -5, 5);
            std::sort(times.begin(), times.end());
            // Every message is unique, so a swapped tie is noticed.
            for (std::size_t i = 0; i < times.size(); ++i) {
                streams[s].push_back({times[i], std::to_string(s) + ":" + std::to_string(i)});
            }
        }
        CHECK(same(mergeStreams(streams), joinAndSort(streams)));
    }

    CHECK(mergeStreams({}).empty());
    CHECK(mergeStreams({{}, {}}).empty());

    // The limits of the question: 10,000 streams and 100,000 entries.
    std::vector<Stream> many(10000);
    for (int s = 0; s < 10000; ++s) {
        for (int i = 0; i < 10; ++i) many[s].push_back({i * 1000LL + s % 7, std::to_string(s)});
    }
    CHECK(same(mergeStreams(many), joinAndSort(many)));
}

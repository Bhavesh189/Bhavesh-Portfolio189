import React, { useEffect, useMemo, useState } from 'react'
import './Opensource.css'

// Snapshot used only if the GitHub API is unreachable. Live data replaces it.
const FALLBACK = [{"repo": "evanphx/json-patch", "number": 232, "title": "v5: fix Equal panic on top-level null", "url": "https://github.com/evanphx/json-patch/pull/232", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "evanphx/json-patch", "number": 231, "title": "v5: Equal panics on top-level null vs array (tryAry nil-ary residual of #226)", "url": "https://github.com/evanphx/json-patch/issues/231", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "JSQLParser/JSqlParser", "number": 3098, "title": "fix: bound recursive-descent depth so deeply nested SQL fails as a parse error instead of StackOverflowError", "url": "https://github.com/JSQLParser/JSqlParser/pull/3098", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "JSQLParser/JSqlParser", "number": 3097, "title": "[BUG] JSQLParser Version : master (eba7862) : deeply nested expressions/sub-selects still throw StackOverflowError", "url": "https://github.com/JSQLParser/JSqlParser/issues/3097", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/three-live", "number": 551, "title": "fix(xr): don't let a second hand/pointer steal the active paint stroke", "url": "https://github.com/google/three-live/pull/551", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-30"}, {"repo": "google/three-live", "number": 552, "title": "Pinching with the second hand mid-stroke silently commits the first paint stroke", "url": "https://github.com/google/three-live/issues/552", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-30"}, {"repo": "google/jsonnet", "number": 1367, "title": "Reject deeply nested JSON in std.parseJson instead of crashing", "url": "https://github.com/google/jsonnet/pull/1367", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "google/jsonnet", "number": 1366, "title": "std.parseJson crashes (stack overflow) on deeply nested JSON", "url": "https://github.com/google/jsonnet/issues/1366", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20157, "title": "manual-validate: connectivity test list leak check always reports zero", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/issues/20157", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-30"}, {"repo": "GoogleCloudPlatform/k8s-config-connector", "number": 20156, "title": "hack/manual-validate: fix connectivity test leak check", "url": "https://github.com/GoogleCloudPlatform/k8s-config-connector/pull/20156", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-30"}, {"repo": "google/wuffs", "number": 332, "title": "gzip: concatenated streams fail with \"bad I/O position\" when fed in small chunks", "url": "https://github.com/google/wuffs/issues/332", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-30"}, {"repo": "google/wuffs", "number": 331, "title": "std/deflate: fix concatenated gzip streams after dst compaction", "url": "https://github.com/google/wuffs/pull/331", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-30"}, {"repo": "GoogleCloudPlatform/scion", "number": 8169, "title": "Broker budget charge ignores kubernetes.resources CPU/memory override", "url": "https://github.com/GoogleCloudPlatform/scion/issues/8169", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-29"}, {"repo": "GoogleCloudPlatform/scion", "number": 8168, "title": "fix(hub): charge kubernetes.resources override against broker budget", "url": "https://github.com/GoogleCloudPlatform/scion/pull/8168", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4964, "title": "fix(tool/neo4j-execute-cypher): make Cypher classifier string-aware so comment markers in literals cannot hide writes", "url": "https://github.com/googleapis/mcp-toolbox/pull/4964", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-29"}, {"repo": "googleapis/mcp-toolbox", "number": 4963, "title": "Cypher classifier: comment marker inside string literal hides write clauses from read-only check", "url": "https://github.com/googleapis/mcp-toolbox/issues/4963", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-29"}, {"repo": "meshery/meshery", "number": 24603, "title": "[Docs] Fix hero logo top spacing on docs homepage", "url": "https://github.com/meshery/meshery/pull/24603", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-29"}, {"repo": "meshery/meshery", "number": 24572, "title": "[Docs] Follow-up to #21256: Homepage hero logo still sits almost flush against the navbar", "url": "https://github.com/meshery/meshery/issues/24572", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-28"}, {"repo": "blowhorn-ai/blowhorn-site", "number": 827, "title": "Fix docs sidebar active indicator spacing", "url": "https://github.com/blowhorn-ai/blowhorn-site/pull/827", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-27"}, {"repo": "meshery/meshery.io", "number": 3294, "title": "Fix low contrast of Subscribe button on the Blog page", "url": "https://github.com/meshery/meshery.io/pull/3294", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-11-26"}, {"repo": "meshery/meshery.io", "number": 3292, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery.io/issues/3292", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-26"}, {"repo": "meshery/meshery", "number": 24412, "title": "[Blog] Subscribe button text is not clearly readable", "url": "https://github.com/meshery/meshery/issues/24412", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-11-26"}, {"repo": "meshery/meshery", "number": 20789, "title": "Archived v0.9 Tutorials category page has broken UI layout", "url": "https://github.com/meshery/meshery/issues/20789", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-07-19"}, {"repo": "meshery/meshery", "number": 20783, "title": "fix(docs): update broken tutorial links in archived v0.9 docs", "url": "https://github.com/meshery/meshery/pull/20783", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20781, "title": "Broken Tutorials link in archived v0.9 documentation redirects to a 404 page", "url": "https://github.com/meshery/meshery/issues/20781", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-07-18"}, {"repo": "meshery/meshery", "number": 20748, "title": "Bhavesh Sharma Attendance", "url": "https://github.com/meshery/meshery/pull/20748", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-17"}, {"repo": "meshery/meshery", "number": 20702, "title": "fix(docs): correct broken installation image references", "url": "https://github.com/meshery/meshery/pull/20702", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-16"}, {"repo": "meshery/meshery", "number": 20701, "title": "Broken installation image references across README and documentation", "url": "https://github.com/meshery/meshery/issues/20701", "state": "closed", "merged": null, "is_pr": false, "created_at": "2026-07-16"}, {"repo": "kubernetes/website", "number": 56491, "title": "Move security.txt to static/.well-known so Hugo serves it", "url": "https://github.com/kubernetes/website/pull/56491", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-07-14"}]


// Recent public contributions, pinned so they show even before the
// live GitHub search indexes them.
const EXTRA = [{"repo": "Turfjs/turf", "number": 3283, "title": "fix(boolean-valid): reject self-crossing rings and holes outside the exterior ring", "url": "https://github.com/Turfjs/turf/pull/3283", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "Turfjs/turf", "number": 3282, "title": "boolean-valid: booleanValid returns true for bowtie rings and holes outside the exterior ring", "url": "https://github.com/Turfjs/turf/issues/3282", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "ClickHouse/ClickHouse", "number": 148804, "title": "optimize_redundant_comparisons folds an always-true OR chain to 1 and hides exceptions from the compared expression", "url": "https://github.com/ClickHouse/ClickHouse/issues/148804", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "fluent/fluent-bit", "number": 13244, "title": "processor_labels: handle sparse samples in metric maps", "url": "https://github.com/fluent/fluent-bit/pull/13244", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "fluent/fluent-bit", "number": 13243, "title": "processor_labels: deleting a label from a sparse metric map corrupts the context and drops it silently", "url": "https://github.com/fluent/fluent-bit/issues/13243", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "mvel/mvel", "number": 834, "title": "Reject instance field of a local class read through the class name in BYTECODE mode", "url": "https://github.com/mvel/mvel/pull/834", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "mvel/mvel", "number": 833, "title": "BYTECODE mode emits GETSTATIC for an instance field of a local class, failing with IncompatibleClassChangeError", "url": "https://github.com/mvel/mvel/issues/833", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "zeroturnaround/zt-zip", "number": 226, "title": "Reject a destination equal to the source in Zips.process()", "url": "https://github.com/zeroturnaround/zt-zip/pull/226", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "zeroturnaround/zt-zip", "number": 225, "title": "Zips.process() truncates the source archive when the destination is the same file (or a symlink to it)", "url": "https://github.com/zeroturnaround/zt-zip/issues/225", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "mdbtools/mdbtools", "number": 502, "title": "mdb-array: allocate bound_values dynamically instead of a fixed 256-entry stack array", "url": "https://github.com/mdbtools/mdbtools/pull/502", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "mdbtools/mdbtools", "number": 501, "title": "mdb-array: stack buffer overflow when a table declares more than 256 columns", "url": "https://github.com/mdbtools/mdbtools/issues/501", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "golang.org/x/oauth2", "number": 877443, "title": "oauth2: clamp expires_in before converting to time.Duration", "url": "https://go-review.googlesource.com/c/oauth2/+/877443", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "CrowCpp/Crow", "number": 1349, "title": "Fix top-level blueprint catchall being skipped", "url": "https://github.com/CrowCpp/Crow/pull/1349", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "CrowCpp/Crow", "number": 1348, "title": "Top-level blueprint catchall is never invoked (global catchall wins)", "url": "https://github.com/CrowCpp/Crow/issues/1348", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "ClickHouse/ClickHouse", "number": 148788, "title": "Reject STREAM hidden behind a view in materialized views and SQL functions", "url": "https://github.com/ClickHouse/ClickHouse/pull/148788", "state": "open", "merged": false, "is_pr": true, "created_at": "2027-01-01"}, {"repo": "ClickHouse/ClickHouse", "number": 148787, "title": "Reject STREAM hidden behind a view in insert-filled materialized views and SQL functions", "url": "https://github.com/ClickHouse/ClickHouse/issues/148787", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "ClickHouse/ClickHouse", "number": 148789, "title": "Constant `0`/`1` in `AND`/`OR` folds away a preceding throwing argument, ignoring `short_circuit_function_evaluation='disable'` and `reorder_arguments=0`", "url": "https://github.com/ClickHouse/ClickHouse/issues/148789", "state": "open", "merged": null, "is_pr": false, "created_at": "2027-01-01"}, {"repo": "ClickHouse/ClickHouse", "number": 148779, "title": "Validate the bucket count when reading a bucketed `Map` column", "url": "https://github.com/ClickHouse/ClickHouse/pull/148779", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "ClickHouse/ClickHouse", "number": 148778, "title": "Bucketed `Map` reader does not validate the bucket count from the `buckets_info` stream", "url": "https://github.com/ClickHouse/ClickHouse/issues/148778", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "canvg/canvg", "number": 1805, "title": "fix: skip circular <use> references instead of overflowing the stack", "url": "https://github.com/canvg/canvg/pull/1805", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "canvg/canvg", "number": 1804, "title": "Circular <use> reference crashes rendering with a stack overflow", "url": "https://github.com/canvg/canvg/issues/1804", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "openbmc/pam-ipmi", "number": 6, "title": "pam_ipmisave: newline in new password can forge another ipmi_pass entry", "url": "https://github.com/openbmc/pam-ipmi/issues/6", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/guice", "number": 1980, "title": "Resolve ..;param and ..\\ segments in ServletUtils.removeDotSegments", "url": "https://github.com/google/guice/pull/1980", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "google/guice", "number": 1979, "title": "guice-servlet: removeDotSegments misses ..;param and ..\\ segments in getPathInfo()", "url": "https://github.com/google/guice/issues/1979", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "msgpack/msgpack-python", "number": 800, "title": "Enforce max_*_len limits in C Unpacker.skip()", "url": "https://github.com/msgpack/msgpack-python/pull/800", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "msgpack/msgpack-python", "number": 799, "title": "C Unpacker.skip() does not enforce max_str_len/max_bin_len/max_array_len/max_map_len/max_ext_len", "url": "https://github.com/msgpack/msgpack-python/issues/799", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/capsem", "number": 503, "title": "A sandbox can print itself Defunct with a kernel panic line", "url": "https://github.com/google/capsem/issues/503", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/capsem", "number": 502, "title": "fix(service): a printed panic line must not mark a VM defunct", "url": "https://github.com/google/capsem/pull/502", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "canvg/canvg", "number": 1802, "title": "Self-referential nested SVG in <image> fetches/renders forever", "url": "https://github.com/canvg/canvg/issues/1802", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "canvg/canvg", "number": 1803, "title": "fix: cap nested SVG depth for image elements", "url": "https://github.com/canvg/canvg/pull/1803", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "Matroska-Org/libmatroska", "number": 261, "title": "KaxBlock: initialise BaseBuffer and Offset in SimpleDataBuffer copy constructor", "url": "https://github.com/Matroska-Org/libmatroska/pull/261", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "Matroska-Org/libmatroska", "number": 263, "title": "[1.x] KaxBlock: initialise BaseBuffer and Offset in SimpleDataBuffer copy constructor", "url": "https://github.com/Matroska-Org/libmatroska/pull/263", "state": "closed", "merged": true, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "google/clusterfuzz", "number": 5766, "title": "crash_analyzer: Android signal regex backtracks superlinearly on long near-miss output", "url": "https://github.com/google/clusterfuzz/issues/5766", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/clusterfuzz", "number": 5767, "title": "crash_analysis: avoid regex backtracking in Android signal check", "url": "https://github.com/google/clusterfuzz/pull/5767", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "google/adk-python", "number": 9111, "title": "fix(workflow): peer-stamped wf_auth interrupt id blocks credential resume (Ambiguous interrupt id)", "url": "https://github.com/google/adk-python/issues/9111", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "google/adk-python", "number": 9112, "title": "fix(workflow): ignore peer-stamped wf_auth ids in rehydration", "url": "https://github.com/google/adk-python/pull/9112", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "OSGeo/PROJ", "number": 5022, "title": "Ordinal coordinate system with no axis is accepted and crashes WKT1 export", "url": "https://github.com/OSGeo/PROJ/issues/5022", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "OSGeo/PROJ", "number": 5023, "title": "Reject ordinal coordinate system without axis", "url": "https://github.com/OSGeo/PROJ/pull/5023", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "OSGeo/PROJ", "number": 5024, "title": "CTable2: north extent uses resX instead of resY, oversized dimensions overflow in valueAt()", "url": "https://github.com/OSGeo/PROJ/issues/5024", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "OSGeo/PROJ", "number": 5025, "title": "CTable2: fix north extent and reject oversized dimensions", "url": "https://github.com/OSGeo/PROJ/pull/5025", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "FFTW/fftw3", "number": 436, "title": "Reject out-of-range wisdom flags instead of aborting on import", "url": "https://github.com/FFTW/fftw3/pull/436", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "esnet/iperf", "number": 2159, "title": "Rate values at or above 2^64 are accepted and become 0 (unlimited)", "url": "https://github.com/esnet/iperf/issues/2159", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "esnet/iperf", "number": 2160, "title": "Reject out-of-range rates instead of wrapping them to 0 (unlimited)", "url": "https://github.com/esnet/iperf/pull/2160", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "pydata/numexpr", "number": 595, "title": "evaluate('9**9**9') hangs building a huge constant integer", "url": "https://github.com/pydata/numexpr/issues/595", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "pydata/numexpr", "number": 596, "title": "Reject constant integer powers with an unbounded result size", "url": "https://github.com/pydata/numexpr/pull/596", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "libts/tslib", "number": 237, "title": "evthres: heap out-of-bounds access when max_slots grows between read_mt calls", "url": "https://github.com/libts/tslib/issues/237", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libts/tslib", "number": 238, "title": "evthres: grow all per-slot arrays together in read_mt", "url": "https://github.com/libts/tslib/pull/238", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}].concat([{"repo": "golang/oauth2", "number": 819, "title": "google/downscope: limit token response body size", "url": "https://github.com/golang/oauth2/pull/819", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "golang/oauth2", "number": 820, "title": "google/downscope: unbounded read of token response body", "url": "https://github.com/golang/oauth2/issues/820", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "golang/oauth2", "number": 821, "title": "oauth2: clamp expires_in before converting to time.Duration", "url": "https://github.com/golang/oauth2/pull/821", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "golang/oauth2", "number": 822, "title": "Large expires_in values overflow time.Duration outside internal/token.go JSON path", "url": "https://github.com/golang/oauth2/issues/822", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libarchive/libarchive", "number": 4099, "title": "shar writer: entry fields starting with '-' are emitted as command options", "url": "https://github.com/libarchive/libarchive/issues/4099", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libarchive/libarchive", "number": 4100, "title": "shar: prefix leading-dash operands with ./ in generated script", "url": "https://github.com/libarchive/libarchive/pull/4100", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "libarchive/libarchive", "number": 4101, "title": "gzip filter: FNAME/FCOMMENT length cap depends on upstream buffering", "url": "https://github.com/libarchive/libarchive/issues/4101", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libarchive/libarchive", "number": 4102, "title": "gzip: enforce FNAME/FCOMMENT length cap regardless of buffering", "url": "https://github.com/libarchive/libarchive/pull/4102", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "derek73/python-nameparser", "number": 1559, "title": "perf: `_name_words` drops leading titles with one `del words[0]` per title, quadratic in a long title run", "url": "https://github.com/derek73/python-nameparser/issues/1559", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libass/libass", "number": 1015, "title": "UB with a huge \\bord value in measure_text_on_eol", "url": "https://github.com/libass/libass/issues/1015", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libass/libass", "number": 1016, "title": "render: clamp layout border sizes to int range", "url": "https://github.com/libass/libass/pull/1016", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "libass/libass", "number": 1017, "title": "UB with a huge \\pbo value", "url": "https://github.com/libass/libass/issues/1017", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libass/libass", "number": 1018, "title": "render: clamp \\pbo before storing it as int", "url": "https://github.com/libass/libass/pull/1018", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "hunspell/hunspell", "number": 1210, "title": "analyze() can return a morph result far beyond MAXMORPHRESULT", "url": "https://github.com/hunspell/hunspell/issues/1210", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "hunspell/hunspell", "number": 1211, "title": "Enforce MAXMORPHRESULT on the analyze() morph result", "url": "https://github.com/hunspell/hunspell/pull/1211", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "hunspell/hunspell", "number": 1212, "title": "Dictionary load is quadratic with many homonyms of one word", "url": "https://github.com/hunspell/hunspell/issues/1212", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "hunspell/hunspell", "number": 1213, "title": "hashmgr: index buckets during dictionary load", "url": "https://github.com/hunspell/hunspell/pull/1213", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "lxml/lxml", "number": 727, "title": "Report srcset, imagesrcset and poster links from iterlinks()", "url": "https://github.com/lxml/lxml/pull/727", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "imageio/imageio", "number": 1325, "title": "BSDF reader accepts blob allocated_size < used_size and deeply nested structures raise RecursionError", "url": "https://github.com/imageio/imageio/issues/1325", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "imageio/imageio", "number": 1326, "title": "BUG: Reject malformed BSDF blob sizes and excessive nesting", "url": "https://github.com/imageio/imageio/pull/1326", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "joblib/joblib", "number": 2009, "title": "Memory returns the wrong cached result for closures capturing different values", "url": "https://github.com/joblib/joblib/issues/2009", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "joblib/joblib", "number": 2010, "title": "FIX include captured closure values in the Memory cache key", "url": "https://github.com/joblib/joblib/pull/2010", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "GrokImageCompression/grok", "number": 456, "title": "MJ2: jp2x box aborts grk_decompress (uncaught exception pointer)", "url": "https://github.com/GrokImageCompression/grok/issues/456", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 321, "title": "Number length limit is bypassed for decimal literals without USE_HI_PRECISION_FLOAT", "url": "https://github.com/netplex/json-smart-v2/issues/321", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 322, "title": "Apply the number length limit to float literals before parsing them", "url": "https://github.com/netplex/json-smart-v2/pull/322", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 323, "title": "Strict modes accept \"-\" as 0 and \"1.\" / \"-.5\" as numbers", "url": "https://github.com/netplex/json-smart-v2/issues/323", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 324, "title": "Reject invalid number forms in strict modes", "url": "https://github.com/netplex/json-smart-v2/pull/324", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 325, "title": "Typed array mapping shifts elements after null, truncates long[], and returns int arrays for short[]", "url": "https://github.com/netplex/json-smart-v2/issues/325", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "netplex/json-smart-v2", "number": 326, "title": "Fix typed array mapping: null positions, long truncation, short array type", "url": "https://github.com/netplex/json-smart-v2/pull/326", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "kohsuke/args4j", "number": 198, "title": "Fail fast when an argument handler consumes no tokens", "url": "https://github.com/kohsuke/args4j/pull/198", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "libecc/libecc", "number": 22, "title": "Bos-Coster batch verification times out when some scalars are zero", "url": "https://github.com/libecc/libecc/issues/22", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "libecc/libecc", "number": 23, "title": "Count only nonzero scalars as active in Bos-Coster batch verification", "url": "https://github.com/libecc/libecc/pull/23", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "pybind/pybind11", "number": 6416, "title": "std::filesystem::path caster swallows __fspath__ exceptions (including KeyboardInterrupt)", "url": "https://github.com/pybind/pybind11/issues/6416", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "pybind/pybind11", "number": 6417, "title": "Propagate __fspath__ errors in std::filesystem::path caster", "url": "https://github.com/pybind/pybind11/pull/6417", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1544, "title": "Parameter binding crashes when conversion shrinks the caller's list, and on a bad TVP sequence", "url": "https://github.com/mkleehammer/pyodbc/issues/1544", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1545, "title": "params: raise instead of crashing on overflow and shrinking parameter lists", "url": "https://github.com/mkleehammer/pyodbc/pull/1545", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1546, "title": "Deleting readvar_initsize / compat_diagrec_byte_length crashes, and attrs_before overflow is passed to the driver as -1", "url": "https://github.com/mkleehammer/pyodbc/issues/1546", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1547, "title": "connection: raise on attrs_before overflow and deleting attributes", "url": "https://github.com/mkleehammer/pyodbc/pull/1547", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1548, "title": "Driver-reported sql_variant type, SQLGetData length and SQLGetInfo length can hang or error the interpreter", "url": "https://github.com/mkleehammer/pyodbc/issues/1548", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "mkleehammer/pyodbc", "number": 1549, "title": "getdata: stop on driver-reported types and lengths that cannot progress", "url": "https://github.com/mkleehammer/pyodbc/pull/1549", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "mpdavis/python-jose", "number": 442, "title": "Duplicate JSON keys in JOSE header / JWT claims are silently accepted (last value wins)", "url": "https://github.com/mpdavis/python-jose/issues/442", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "mpdavis/python-jose", "number": 443, "title": "Reject duplicate keys in JOSE header and JWT claims JSON", "url": "https://github.com/mpdavis/python-jose/pull/443", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}, {"repo": "mpdavis/python-jose", "number": 444, "title": "Malformed alg/enc or key escapes jwt.decode/jwe.decrypt as TypeError/JWKError instead of JWTError/JWEError", "url": "https://github.com/mpdavis/python-jose/issues/444", "state": "open", "merged": null, "is_pr": false, "created_at": "2026-12-31"}, {"repo": "mpdavis/python-jose", "number": 445, "title": "Surface malformed alg/enc and key errors as JOSE errors", "url": "https://github.com/mpdavis/python-jose/pull/445", "state": "open", "merged": false, "is_pr": true, "created_at": "2026-12-31"}])

const PRIVATE_REPORTS = [
  {
    "repo": "tensorflow/models",
    "id": "GHSA-6c5x-xxfv-rprc",
    "status": "Triage",
    "date": "2027-01-01"
  },
  {
    "repo": "google/clusterfuzz",
    "id": "GHSA-25pq-qh43-cvhv",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "fsspec/filesystem_spec",
    "id": "GHSA-pxjh-4mww-f8wf",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "mvel/mvel",
    "id": "GHSA-cqw4-7q77-r23m",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "mvel/mvel",
    "id": "GHSA-8jcm-7vq2-c33j",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "npm/cli",
    "id": "GHSA-7wx7-q4vh-v7xx",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "google/clusterfuzz",
    "id": "GHSA-vm8c-5g64-2p4q",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "angular/angular",
    "id": "GHSA-fv7w-h6qm-6mrc",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "openmrs/openmrs-core",
    "id": "GHSA-wgp3-gg5q-6393",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "libunwind/libunwind",
    "id": "GHSA-f3j5-8f9w-v3cx",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "PyCalendar/icalendar",
    "id": "GHSA-3chh-px6q-rc64",
    "status": "Triage \u2014 High 7.5, patched in 7.0.4 listed, no CVE",
    "date": "2026-12-31"
  },
  {
    "repo": "cloud-custodian/cloud-custodian",
    "id": "GHSA-x972-2mfw-gfwq",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "javaparser/javaparser",
    "id": "GHSA-98pm-qc4j-xjhw",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "harfbuzz/harfbuzz",
    "id": "GHSA-47wg-3742-xcfp",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "harfbuzz/harfbuzz",
    "id": "GHSA-h2h8-vrc9-43mx",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "libarchive/libarchive",
    "id": "GHSA-xj6f-vw69-p77w",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "strukturag/libde265",
    "id": "GHSA-g7h6-grcf-446h",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "strukturag/libde265",
    "id": "GHSA-gc4v-m5w2-49c9",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "strukturag/libde265",
    "id": "GHSA-h22f-fjmh-f383",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "mpv-player/mpv",
    "id": "GHSA-vwrx-j549-g5h5",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "pytorch/cpuinfo",
    "id": "GHSA-5fx6-m96j-q682",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "pytorch/cpuinfo",
    "id": "GHSA-2334-f2h6-45cf",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "google/go-containerregistry",
    "id": "GHSA-8fw5-67hp-xrp5",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "kubeflow/spark-operator",
    "id": "GHSA-j6hp-3478-rxpg",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "kubeflow/spark-operator",
    "id": "GHSA-xmg4-jr6g-2g5c",
    "status": "Triage",
    "date": "2026-12-31"
  },
  {
    "repo": "msgpack/msgpack-python",
    "id": "GHSA-3wr4-px52-wm4h",
    "status": "Closed \u2014 regular issue #799, PR #800",
    "date": "2026-12-31"
  },
  {
    "repo": "google/cybernetic-agent-governance-engine",
    "id": "GHSA-8836-rxmp-xcw6",
    "status": "Accepted \u2014 coordinated disclosure",
    "date": "2026-12-30"
  },
  {
    "repo": "google/cybernetic-agent-governance-engine",
    "id": "GHSA-36qg-9r6f-7c6v",
    "status": "Closed \u2014 fix merged",
    "note": "Fixed in PR #1202, credited to @Bhavesh189. No CVE: affected code was unreleased only.",
    "date": "2026-12-30"
  }
]

const VRP_REPORTS = [
  {
    "program": "Security email",
    "id": "Fix 6c5436d3",
    "url": "https://codeberg.org/mbunkus/mkvtoolnix/commit/6c5436d39a53dea264b5a06bbed728029fe12222",
    "project": "MKVToolNix",
    "status": "Fixed upstream \u00b7 credited in AUTHORS + NEWS",
    "date": "2027-01-01"
  },
  {
    "program": "Jenkins Security",
    "id": "SECURITY-6894",
    "project": "Jenkins Build With Parameters plugin",
    "status": "Tracking",
    "date": "2027-01-01"
  },
  {
    "program": "Jenkins Security",
    "id": "SECURITY-6891",
    "project": "Jenkins Git plugin",
    "status": "Tracking",
    "date": "2027-01-01"
  },
  {
    "program": "Jenkins Security",
    "id": "SECURITY-6890",
    "project": "Jenkins Harbor plugin",
    "status": "Tracking",
    "date": "2027-01-01"
  },
  {
    "program": "Sourceware Bugzilla",
    "id": "Bug 35262",
    "url": "https://sourceware.org/bugzilla/show_bug.cgi?id=35262",
    "project": "elfutils",
    "status": "Reported \u00b7 UNCONFIRMED",
    "date": "2026-12-31"
  },
  {
    "program": "Google OSS VRP",
    "id": "Report 601736526",
    "url": "https://bughunters.google.com/issues/601736526",
    "project": "gemini-cli",
    "status": "New",
    "date": "2026-12-30"
  },
  {
    "program": "Google OSS VRP",
    "id": "Report 601525151",
    "url": "https://bughunters.google.com/issues/601525151",
    "project": "gemini-cli",
    "status": "New",
    "date": "2026-12-30"
  },
  {
    "program": "Google OSS VRP",
    "id": "15 reports",
    "project": "googleapis",
    "status": "9 New \u00b7 6 Infeasible",
    "date": "2026-12-28"
  },
  {
    "program": "Google OSS VRP",
    "id": "Report 601428359",
    "url": "https://bughunters.google.com/issues/601428359",
    "project": "Scion",
    "status": "Won't Fix",
    "date": "2026-12-29"
  },
  {
    "program": "Bugcrowd",
    "id": "BB2912264287111",
    "project": "Tata Play",
    "status": "Under investigation",
    "date": "2026-12-29"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "TYPO3",
    "status": "Reported",
    "date": "2026-12-30"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "Quicko",
    "status": "Reported",
    "date": "2026-12-29"
  },
  {
    "program": "Sourceware Bugzilla",
    "id": "Bug 35257",
    "url": "https://sourceware.org/bugzilla/show_bug.cgi?id=35257",
    "project": "binutils",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Eclipse GitLab",
    "id": "Work item 2069",
    "url": "https://gitlab.eclipse.org/security/vulnerability-reports/-/work_items/2069",
    "project": "jakarta-mail",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Mozilla Bugzilla",
    "id": "Bug 2112389",
    "url": "https://bugzilla.mozilla.org/show_bug.cgi?id=2112389",
    "project": "NSS",
    "status": "Duplicate",
    "date": "2026-12-30"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "IPFS kubo",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "KDE kimageformats",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "cert-manager",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "x265",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "LZO",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "Exim",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "GNU cpio",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "dulwich",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "Apache Felix",
    "status": "Reported",
    "date": "2026-12-31"
  },
  {
    "program": "Security email",
    "id": "\u2014",
    "project": "OpenSSH",
    "status": "Reported",
    "date": "2026-12-31"
  }
]

const OWN_OWNERS = ['Bhavesh189', 'Obfinityy']
const EXCLUDED_REPOS = ['zulip/zulip']

// Some maintainers merge a pull request by applying its commits to their
// own branch and then closing the PR, so GitHub reports it as "closed"
// with no merged_at even though the patch landed (authorship preserved).
// List those here as "owner/repo#number" so they show as Merged — in the
// badge, the summary counts and the status filter alike.
const MANUALLY_MERGED = new Set([
  'libimobiledevice/libplist#379', // merged as 2626878 by nikias
])

function isMerged(item) {
  return Boolean(
    item.is_pr && (item.merged || MANUALLY_MERGED.has(`${item.repo}#${item.number}`))
  )
}

// Badge colour for GHSA / VRP cards, derived from the status text.
function reportBadgeClass(status) {
  const s = String(status || '').toLowerCase()
  if (s.startsWith('closed') || s.includes("won't fix") || s.includes('duplicate') || s.includes('infeasible')) return 'os-closed'
  if (s.startsWith('accepted') || s.includes('merged')) return 'os-merged'
  return 'os-open'
}

function statusOf(item) {
  if (isMerged(item)) return 'merged'
  return item.state
}

function orgOf(item) {
  return item.repo.split('/')[0]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// created_at is a full GitHub timestamp for live data
// (for example 2026-12-30T11:02:00Z). The fallback snapshot only has a
// date, so it stays date-only and no time is invented for it.
function hasTime(createdAt) {
  return createdAt.includes('T')
}

function parseTimestamp(createdAt) {
  if (hasTime(createdAt)) return new Date(createdAt)
  const [y, m, d] = createdAt.split('-').map(Number)
  return new Date(y, m - 1, d)
}

// Local calendar day (midnight) for grouping, filters and relative time.
function parseDate(createdAt) {
  const dt = parseTimestamp(createdAt)
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate())
}

function formatDate(createdAt) {
  const dt = parseTimestamp(createdAt)
  return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`
}

// Exact opening time in the visitor's local timezone, in professional
// English: "30 Dec 2026, 4:32 PM". Date-only fallback data shows no time.
function formatTimestamp(createdAt) {
  const dt = parseTimestamp(createdAt)
  const date = formatDate(createdAt)
  if (!hasTime(createdAt)) return date
  const hour24 = dt.getHours()
  const hour12 = hour24 % 12 || 12
  const minutes = String(dt.getMinutes()).padStart(2, '0')
  const meridiem = hour24 < 12 ? 'AM' : 'PM'
  return `${date}, ${hour12}:${minutes} ${meridiem}`
}

function todayStart() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function daysAgo(createdAt) {
  return Math.round((todayStart() - parseDate(createdAt)) / 86400000)
}

function dateStrOf(dt) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`
}

function relativeTime(createdAt) {
  const days = daysAgo(createdAt)
  if (days <= 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  if (months < 12) return months === 1 ? '1 month ago' : `${months} months ago`
  const years = Math.floor(months / 12)
  return years === 1 ? '1 year ago' : `${years} years ago`
}

function monthKey(createdAt) {
  return dateStrOf(parseDate(createdAt)).slice(0, 7) // YYYY-MM, local time
}

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  return `${MONTHS_FULL[m - 1]} ${y}`
}

// Timeline bucket for a date: Today, Yesterday, This week, then month-year.
function bucketOf(createdAt) {
  const days = daysAgo(createdAt)
  if (days <= 0) return { key: 'today', label: `Today \u00b7 ${formatDate(dateStrOf(todayStart()))}` }
  if (days === 1) {
    const y = todayStart()
    y.setDate(y.getDate() - 1)
    return { key: 'yesterday', label: `Yesterday \u00b7 ${formatDate(dateStrOf(y))}` }
  }
  if (days < 7) return { key: 'this-week', label: 'This week' }
  const key = monthKey(createdAt)
  return { key, label: monthLabel(key) }
}

// --- Issue <-> PR pairing -------------------------------------------------
// A PR and an issue in the same repo belong together when the PR says
// "Fixes #N" (title or body), or their titles clearly describe the same
// thing (shared meaningful words, close in time).
const TITLE_STOPWORDS = new Set(
  ('fix fixes fixed the a an and or of to in on for with from is are was were be ' +
    'still when into after before follow up docs doc blog hack manual').split(' ')
)

function titleTokens(title) {
  return new Set(
    (title.toLowerCase().match(/[a-z0-9]+/g) || []).filter(
      (w) => w.length > 1 && !TITLE_STOPWORDS.has(w)
    )
  )
}

function pairCandidates(items) {
  const issues = items.filter((i) => !i.is_pr)
  const prs = items.filter((i) => i.is_pr)
  const candidates = []
  issues.forEach((issue) => {
    const issueTokens = titleTokens(issue.title)
    prs
      .filter((pr) => pr.repo === issue.repo)
      .forEach((pr) => {
        const refText = `${pr.title} ${pr.body || ''}`
        const explicit = new RegExp(
          `\\b(?:fix(?:e[sd])?|close[sd]?|resolve[sd]?)\\s+#${issue.number}\\b`,
          'i'
        ).test(refText)
        const prTokens = titleTokens(pr.title)
        const shared = [...issueTokens].filter((w) => prTokens.has(w)).length
        const overlap =
          issueTokens.size && prTokens.size
            ? shared / Math.min(issueTokens.size, prTokens.size)
            : 0
        const dateDiff = Math.abs(daysAgo(issue.created_at) - daysAgo(pr.created_at))
        if (explicit || (shared >= 2 && overlap >= 0.3 && dateDiff <= 21)) {
          candidates.push({
            issue,
            pr,
            score: explicit ? 2 : overlap,
            shared,
            dateDiff,
          })
        }
      })
  })
  // Best matches first; each issue/PR pairs at most once.
  return candidates.sort(
    (a, b) => b.score - a.score || b.shared - a.shared || a.dateDiff - b.dateDiff
  )
}

// Turn a flat item list into display units: issue+PR pairs and singles.
// Pairing runs on the already-filtered list, so if a filter keeps only one
// half of a pair, that half simply shows as a single card.
function buildUnits(items) {
  const used = new Set()
  const units = []
  pairCandidates(items).forEach(({ issue, pr }) => {
    if (used.has(issue.url) || used.has(pr.url)) return
    used.add(issue.url)
    used.add(pr.url)
    const times = [issue, pr].map((i) => parseTimestamp(i.created_at).getTime())
    units.push({
      key: `${issue.url}|${pr.url}`,
      repo: issue.repo,
      // A pair sorts by its newest half when newest-first, and by its
      // oldest half when oldest-first. Inside the card the issue always
      // comes first, then the pull request.
      newestAt: Math.max(...times),
      oldestAt: Math.min(...times),
      issue,
      pr,
      items: [issue, pr],
    })
  })
  items.forEach((item) => {
    if (used.has(item.url)) return
    const at = parseTimestamp(item.created_at).getTime()
    units.push({
      key: item.url,
      repo: item.repo,
      newestAt: at,
      oldestAt: at,
      item,
      items: [item],
    })
  })
  return units
}

function Card({ item }) {
  const status = statusOf(item)
  return (
    <a className="os-card" href={item.url} target="_blank" rel="noopener noreferrer">
      <div className="os-card-top">
        <span className="os-repo">{item.repo}</span>
        <span className="os-badges">
          <span className="os-badge os-type">{item.is_pr ? 'PR' : 'Issue'}</span>
          <span className={'os-badge os-' + status}>{status}</span>
        </span>
      </div>
      <div className="os-title">{item.title}</div>
      <div className="os-meta">
        #{item.number} &middot; Opened{' '}
        <time className="os-time" dateTime={item.created_at}>
          {formatTimestamp(item.created_at)}
        </time>{' '}
        &middot; {relativeTime(item.created_at)}
      </div>
    </a>
  )
}

// One row inside a pair card: its own link, its own status badge.
function PairRow({ item }) {
  const status = statusOf(item)
  const kind = item.is_pr ? 'PR' : 'Issue'
  return (
    <a
      className="os-pair-row"
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${kind} #${item.number}: ${item.title}`}
    >
      <span className="os-pair-main">
        <span className="os-pair-head">
          <span className="os-badge os-type">{kind} #{item.number}</span>
          <span className={'os-badge os-' + status}>{status}</span>
        </span>
        <span className="os-title">{item.title}</span>
        <span className="os-meta">
          Opened{' '}
          <time className="os-time" dateTime={item.created_at}>
            {formatTimestamp(item.created_at)}
          </time>{' '}
          &middot; {relativeTime(item.created_at)}
        </span>
      </span>
      <span className="os-pair-arrow" aria-hidden="true">&rarr;</span>
    </a>
  )
}

function PairCard({ unit }) {
  return (
    <div className="os-card os-pair-card">
      <div className="os-card-top">
        <span className="os-repo">{unit.repo}</span>
        <span className="os-badges">
          <span className="os-badge os-pair-badge">Issue + PR</span>
        </span>
      </div>
      <PairRow item={unit.issue} />
      <PairRow item={unit.pr} />
    </div>
  )
}

function UnitCard({ unit }) {
  return unit.item ? <Card item={unit.item} /> : <PairCard unit={unit} />
}

const Opensource = () => {
  const [items, setItems] = useState([...EXTRA, ...FALLBACK])
  const [live, setLive] = useState(false)
  const [search, setSearch] = useState('')
  const [org, setOrg] = useState('all')
  const [type, setType] = useState('all') // all | pr | issue
  const [status, setStatus] = useState('all') // all | merged | open | closed
  const [time, setTime] = useState('all') // all | 30 | 90 | year
  const [sort, setSort] = useState('new') // new | old
  const [section, setSection] = useState('all') // all | opensource | private | vrp

  useEffect(() => {
    // The search API returns at most 100 results per page, newest first.
    // There are well over 100 contributions now, so a single page pushed
    // the older merged PRs out of the list entirely (the Merged count
    // showed only the few merged PRs that happened to be recent).
    // Page through every result instead. If a later page fails (for
    // example the unauthenticated search rate limit), keep whatever
    // pages already arrived rather than dropping back to the snapshot.
    const fetchAll = async () => {
      const base =
        'https://api.github.com/search/issues?q=author%3ABhavesh189%20-user%3ABhavesh189%20-org%3AObfinityy&per_page=100&sort=created&order=desc'
      const all = []
      for (let page = 1; page <= 10; page += 1) {
        const r = await fetch(`${base}&page=${page}`)
        if (!r.ok) {
          if (page === 1) throw new Error(r.status)
          break
        }
        const data = await r.json()
        all.push(...data.items)
        if (all.length >= data.total_count || data.items.length < 100) break
      }
      return all
    }
    fetchAll()
      .then((allItems) => {
        const external = allItems
          .map((i) => ({
            repo: i.repository_url.split('/').slice(-2).join('/'),
            number: i.number,
            title: i.title,
            url: i.html_url,
            state: i.state,
            merged: Boolean(i.pull_request && i.pull_request.merged_at),
            is_pr: Boolean(i.pull_request),
            created_at: i.created_at,
            body: i.body || '',
          }))
          .filter((i) => !OWN_OWNERS.includes(i.repo.split('/')[0]))
        if (external.length) {
          setItems([...EXTRA.filter((e) => !external.some((i) => i.repo === e.repo && i.number === e.number)), ...external])
          setLive(true)
        }
      })
      .catch(() => {})
  }, [])

  const visible = useMemo(
    () =>
      items.filter(
        (i) =>
          !EXCLUDED_REPOS.includes(i.repo) &&
          // Closed without merging means the PR was rejected — those
          // never show here. Merged PRs (including MANUALLY_MERGED),
          // open PRs/issues and closed issues stay.
          !(i.is_pr && i.state === 'closed' && !isMerged(i))
      ),
    [items]
  )

  const stats = useMemo(() => {
    const prs = visible.filter((i) => i.is_pr)
    return {
      today: visible.filter((i) => daysAgo(i.created_at) <= 0).length,
      prs: prs.length,
      merged: prs.filter((i) => statusOf(i) === 'merged').length,
      open: visible.filter((i) => statusOf(i) === 'open').length,
      issues: visible.filter((i) => !i.is_pr).length,
      orgs: new Set(visible.map(orgOf)).size,
    }
  }, [visible])

  const orgOptions = useMemo(() => {
    const counts = new Map()
    visible.forEach((i) => counts.set(orgOf(i), (counts.get(orgOf(i)) || 0) + 1))
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [visible])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const list = visible.filter((i) => {
      if (org !== 'all' && orgOf(i) !== org) return false
      if (type === 'pr' && !i.is_pr) return false
      if (type === 'issue' && i.is_pr) return false
      if (status !== 'all' && statusOf(i) !== status) return false
      if (time === '30' || time === '90') {
        const days = (today - parseDate(i.created_at)) / 86400000
        if (days > Number(time)) return false
      }
      if (time === 'year' && parseDate(i.created_at).getFullYear() !== now.getFullYear()) return false
      if (q && !`${i.title} ${i.repo}`.toLowerCase().includes(q)) return false
      return true
    })
    return list
  }, [visible, search, org, type, status, time])

  // Pair issues with their PRs, then sort units by exact opening time
  // (newest first by default) and bucket them: Today, Yesterday,
  // This week, then month by month.
  const groups = useMemo(() => {
    const units = buildUnits(filtered)
    const sortTime = (unit) => (sort === 'new' ? unit.newestAt : unit.oldestAt)
    units.sort((a, b) =>
      sort === 'new'
        ? sortTime(b) - sortTime(a) || a.repo.localeCompare(b.repo)
        : sortTime(a) - sortTime(b) || a.repo.localeCompare(b.repo)
    )
    const map = new Map()
    units.forEach((unit) => {
      const bucket = bucketOf(new Date(sortTime(unit)).toISOString())
      if (!map.has(bucket.key)) map.set(bucket.key, { ...bucket, units: [], count: 0 })
      const group = map.get(bucket.key)
      group.units.push(unit)
      group.count += unit.items.length
    })
    return [...map.values()]
  }, [filtered, sort])

  const filtersActive =
    search || org !== 'all' || type !== 'all' || status !== 'all' || time !== 'all'

  function clearFilters() {
    setSearch('')
    setOrg('all')
    setType('all')
    setStatus('all')
    setTime('all')
  }

  return (
    <main className="os-page">
      <div className="os-inner">
        <a className="os-back" href="/">&larr; Back to portfolio</a>
        <h1>Open Source &amp; Security Research</h1>
        <p className="os-sub">
          Everything in one place: open-source pull requests and issues,
          private security advisories, and vulnerability research reports
          {live ? ' \u00b7 open-source list live from GitHub' : ''}.
        </p>
        <nav className="os-sections" aria-label="Sections">
          {[['all','All'],['opensource','Open Source'],['private','Private Reports (GHSA)'],['vrp','Vulnerability Research (VRP)']].map(([key,label]) => (
            <button key={key} type="button" className={'os-section-tab' + (section === key ? ' os-section-active' : '')} onClick={() => setSection(key)}>{label}</button>
          ))}
        </nav>

        {(section === 'all' || section === 'opensource') && (<>
        <section className="os-stats" aria-label="Summary">
          <div className="os-stat os-stat-today"><strong>{stats.today}</strong><span>Today</span></div>
          <div className="os-stat"><strong>{stats.prs}</strong><span>Pull requests</span></div>
          <div className="os-stat"><strong>{stats.merged}</strong><span>Merged</span></div>
          <div className="os-stat"><strong>{stats.open}</strong><span>Open</span></div>
          <div className="os-stat"><strong>{stats.issues}</strong><span>Issues</span></div>
          <div className="os-stat"><strong>{stats.orgs}</strong><span>Organizations</span></div>
        </section>

        <section className="os-filters" aria-label="Filters">
          <input
            className="os-search"
            type="search"
            placeholder="Search title or repository..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="os-selects">
            <label>
              Organization
              <select value={org} onChange={(e) => setOrg(e.target.value)}>
                <option value="all">All organizations ({visible.length})</option>
                {orgOptions.map(([name, count]) => (
                  <option key={name} value={name}>{name} ({count})</option>
                ))}
              </select>
            </label>
            <label>
              Type
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">All</option>
                <option value="pr">Pull requests</option>
                <option value="issue">Issues</option>
              </select>
            </label>
            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All</option>
                <option value="merged">Merged</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
            </label>
            <label>
              Time
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="all">All time</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="year">This year</option>
              </select>
            </label>
            <label>
              Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Newest first</option>
                <option value="old">Oldest first</option>
              </select>
            </label>
          </div>
          <div className="os-result-row">
            <span>
              Showing {filtered.length} of {visible.length}
            </span>
            {filtersActive && (
              <button type="button" className="os-clear" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </section>


        </>)}

        {(section === 'all' || section === 'opensource') && (<>

        {groups.length === 0 ? (
          <p className="os-empty">Nothing matches these filters. Try clearing them.</p>
        ) : (
          groups.map((group) => (
            <section key={group.key} className="os-group">
              <h2>
                {group.label}
                <span className="os-group-count">
                  {group.count} {group.count === 1 ? 'contribution' : 'contributions'}
                </span>
              </h2>
              <div className="os-grid">
                {group.units.map((unit) => <UnitCard key={unit.key} unit={unit} />)}
              </div>
            </section>
          ))
        )}
        </>)}

        {(section === 'all' || section === 'private') && (
        <section className="os-group">
          <h2>
            Private Reports (GHSA)
            <span className="os-group-count">{PRIVATE_REPORTS.length} advisories</span>
          </h2>
          <p className="os-note">Private security advisories I have reported. Only the project and status are shown here; details stay private until each advisory is published.</p>
          <div className="os-grid">
            {PRIVATE_REPORTS.map((a) => (
              <a className="os-card os-card-link" key={a.id} href={`https://github.com/${a.repo}/security/advisories/${a.id}`} target="_blank" rel="noreferrer">
                <div className="os-card-top">
                  <span className="os-repo">{a.repo}</span>
                  <span className={'os-badge ' + reportBadgeClass(a.status)}>{a.status}</span>
                </div>
                <div className="os-title">Private security advisory</div>
                {a.note && <div className="os-meta">{a.note}</div>}
                <div className="os-meta">{a.id} &middot; {formatDate(a.date)}</div>
                <div className="os-open-link">Open report &#8599;</div>
              </a>
            ))}
          </div>
        </section>
        )}

        {(section === 'all' || section === 'vrp') && (
        <section className="os-group">
          <h2>
            Vulnerability Research (VRP)
            <span className="os-group-count">{VRP_REPORTS.length} reports</span>
          </h2>
          <p className="os-note">Reports filed through vulnerability reward programs, bug bounty platforms and project security channels. Project and status only; report details stay with the program.</p>
          <div className="os-grid">
            {VRP_REPORTS.map((a, idx) => {
              const inner = (<>
                <div className="os-card-top">
                  <span className="os-repo">{a.project}</span>
                  <span className={'os-badge ' + reportBadgeClass(a.status)}>{a.status}</span>
                </div>
                <div className="os-title">{a.program}</div>
                <div className="os-meta">{a.id} &middot; {formatDate(a.date)}</div>
                {a.url && <div className="os-open-link">Open report &#8599;</div>}
              </>)
              return a.url ? (
                <a className="os-card os-card-link" key={a.program + a.project + idx} href={a.url} target="_blank" rel="noreferrer">{inner}</a>
              ) : (
                <div className="os-card" key={a.program + a.project + idx}>{inner}</div>
              )
            })}
          </div>
        </section>
        )}

      </div>
    </main>
  )
}

export default Opensource

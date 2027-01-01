# Third-party notices

Windows builds use Zig 0.13.0 and MinGW-w64 runtime components. Their license texts are included in [licenses](licenses). Operating system APIs are provided by Windows or macOS.

VB-CABLE and BlackHole are optional external downloads under their own terms. No virtual audio driver, third-party measurement library, music, or headphone response database is distributed here. Device and product names identify compatibility or tuning targets. No manufacturer endorsement is implied.

The DSP uses K-weighting coefficients for 48 kHz from [ITU-R BS.1770](https://www.itu.int/rec/R-REC-BS.1770) and standard filter mathematics described in the [Audio EQ Cookbook](https://www.w3.org/TR/audio-eq-cookbook/). The automatic matching algorithm does not implement a full standards-compliant loudness meter.

Only redistribute imported EQ files when you have the necessary rights. Saving a custom preset includes the filter values.

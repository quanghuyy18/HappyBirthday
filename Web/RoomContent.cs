using System.Text.Json;
using System.Text.Json.Serialization;
using Birthday;

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
record BirthdayText(string TenNguoiNhan, int Tuoi, string TieuDeThiep,
    List<string> LoiChuc, string QuaBiMat);

sealed class RoomContent(string file, ILogger logger)
{
    readonly object gate = new();
    BirthdayText current = null!;
    string? previous;
    string Backup => file + ".lastgood";

    public void Initialize(Party saved)
    {
        current = new(saved.Name,saved.Age, "Thân gửi Laam ♡♡♡", saved.Cards,saved.Gift);
        if (File.Exists(Backup)) TryLoad(Backup, false);
        Read();
    }

    public BirthdayText Read()
    {
        lock(gate)
        {
            TryLoad(file, true);
            return current;
        }
    }

    void TryLoad(string source, bool persist)
    {
        try
        {
            if (new FileInfo(source).Length > 150000)
                throw new InvalidDataException("Tệp vượt 150 KB.");
            string raw = File.ReadAllText(source);
            if (persist && raw == previous) return;
            var p = JsonSerializer.Deserialize<BirthdayText>(raw);
            if (p == null || !PartyService.Valid(p.TenNguoiNhan,40))
                throw new InvalidDataException("TenNguoiNhan cần 1–40 ký tự.");
            if (p.Tuoi is <1 or >120) throw new InvalidDataException("Tuoi từ 1 đến 120.");
            if (!PartyService.Valid(p.TieuDeThiep,80)) throw new InvalidDataException("TieuDeThiep cần 1–80 ký tự.");
            if (!PartyService.Valid(p.QuaBiMat,300)) throw new InvalidDataException("QuaBiMat cần 1–300 ký tự.");
            if (p.LoiChuc is not {Count:<=20} || p.LoiChuc.Any(x=>!PartyService.Valid(x,600)))
                throw new InvalidDataException("LoiChuc tối đa 20 thiệp, mỗi thiệp 1–600 ký tự.");
            current = p;
            if (!persist) return;
            previous = raw;
            try {
                File.WriteAllText(Backup+".tmp", raw);
                File.Move(Backup+".tmp", Backup, true);
            } catch(Exception e) when(e is IOException or UnauthorizedAccessException) {
                logger.LogWarning("Không lưu được bản dự phòng {Path}. Chỉ giữ trong bộ nhớ.", Backup);
            }
        }
        catch(JsonException e) {
            logger.LogWarning("{Path} sai JSON tại dòng {Line}, byte {Position}. Đang giữ nội dung hợp lệ trước đó.",source,e.LineNumber+1,e.BytePositionInLine+1);
        }
        catch(Exception e) when(e is InvalidDataException or IOException or UnauthorizedAccessException) {
            logger.LogWarning("{Path} lỗi: {Reason} Đang giữ nội dung hợp lệ trước đó.",source,e.Message);
        }
    }
}

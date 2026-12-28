namespace Birthday;
public class Party {
    public int Id { get; set; } = 1;
    public string Name { get; set; } = "Lâm";
    public int Age { get; set; } = 18;
    public string Gift { get; set; } = "Một buổi hẹn trà matcha và bánh ngọt 🍵";
    public List<string> Cards { get; set; } = ["Gửi bạn một chiếc ôm! Mong tuổi mới của bạn có những buổi sáng thong thả và thật nhiều lý do để mỉm cười. ♡"];
}
public class Wish {
    public int Id { get; set; }
    public required string Text { get; set; }
    public DateTime Created { get; set; } = DateTime.UtcNow;
}
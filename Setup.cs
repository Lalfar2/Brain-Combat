using System;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Brain Combat — Установка")]
[assembly: AssemblyProduct("Brain Combat")]
[assembly: AssemblyVersion("1.5.1.0")]
[assembly: AssemblyFileVersion("1.5.1.0")]

sealed class Setup : Form
{
    const string Game = "BrainCombat.html";
    const string Description = "Brain Combat 1.5.1";
    readonly string folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BrainCombat");
    readonly string link = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), "Brain Combat.lnk");
    string Target { get { return Path.Combine(folder, Game); } }

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.Run(new Setup());
    }

    Setup()
    {
        Text = "Brain Combat • Установка и удаление";
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        AutoScaleDimensions = new SizeF(96, 96);
        AutoScaleMode = AutoScaleMode.Dpi;
        ClientSize = new Size(520, 340);
        BackColor = Color.FromArgb(19, 24, 42);
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 10);
        Color mint = Color.FromArgb(85, 235, 192);
        Controls.Add(new Label { Text = "BRAIN COMBAT", Font = new Font("Segoe UI", 22, FontStyle.Bold),
            Bounds = new Rectangle(24, 20, 335, 50), ForeColor = mint });
        Controls.Add(new Label { Text = "ВЕРСИЯ  1.5.1", Bounds = new Rectangle(368, 37, 140, 26) });
        Controls.Add(new Label { Text = "Игра откроется в вашем браузере через ярлык на рабочем столе. Интернет для игры не требуется.",
            Bounds = new Rectangle(28, 82, 465, 60) });
        Controls.Add(new Label { Text = "Папка игры", ForeColor = mint, Bounds = new Rectangle(28, 149, 465, 24) });
        Controls.Add(new TextBox { Text = folder, ReadOnly = true, BorderStyle = BorderStyle.None,
            BackColor = BackColor, ForeColor = ForeColor, Bounds = new Rectangle(29, 176, 462, 26) });
        Controls.Add(new Label { Text = "Для удаления игры снова запустите этот установщик.",
            Bounds = new Rectangle(28, 215, 465, 42) });
        Button install = new Button { Text = "Установить", BackColor = mint, ForeColor = BackColor,
            FlatStyle = FlatStyle.Flat, Bounds = new Rectangle(272, 265, 220, 46) };
        Button remove = new Button { Text = "Удалить игру", FlatStyle = FlatStyle.Flat,
            Bounds = new Rectangle(28, 265, 220, 46) };
        install.Click += delegate { RunAction(false); };
        remove.Click += delegate { RunAction(true); };
        Controls.AddRange(new Control[] { install, remove });
    }

    void RunAction(bool remove)
    {
        if (remove && MessageBox.Show(this, "Удалить файл игры и её ярлык?", Text,
            MessageBoxButtons.YesNo, MessageBoxIcon.Question, MessageBoxDefaultButton.Button2) != DialogResult.Yes) return;
        try
        {
            byte[] data;
            using (Stream source = Assembly.GetExecutingAssembly().GetManifestResourceStream(Game))
            using (MemoryStream buffer = new MemoryStream())
            {
                source.CopyTo(buffer);
                data = buffer.ToArray();
            }
            if (Directory.Exists(folder) && (File.GetAttributes(folder) & FileAttributes.ReparsePoint) != 0)
                throw new IOException("Папка игры является ссылкой. Операция отменена.");
            bool hasGame = File.Exists(Target);
            bool hasLink = File.Exists(link);
            bool sameGame = hasGame && new FileInfo(Target).Length == data.Length &&
                File.ReadAllBytes(Target).SequenceEqual(data);
            dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            dynamic shortcut = shell.CreateShortcut(link);
            bool sameLink = hasLink && shortcut.TargetPath == Target && shortcut.Description == Description;
            if (remove)
            {
                if (sameGame) File.Delete(Target);
                if (sameLink) File.Delete(link);
                if (sameGame && Directory.Exists(folder) && !Directory.EnumerateFileSystemEntries(folder).Any())
                    Directory.Delete(folder);
                MessageBox.Show(this, (sameGame || sameLink ? "Удаление завершено." : "Файлы этой версии не найдены.") +
                    "\nИзменённые файлы и данные браузера сохранены.", Text);
                return;
            }
            if ((hasGame && !sameGame) || (hasLink && !sameLink))
                throw new IOException("Файл игры или ярлык с таким именем уже существует. Переименуйте его и повторите установку.");
            Directory.CreateDirectory(folder);
            if (!hasGame)
                using (FileStream file = new FileStream(Target, FileMode.CreateNew))
                    file.Write(data, 0, data.Length);
            if (!hasLink)
            {
                shortcut.TargetPath = Target;
                shortcut.Description = Description;
                shortcut.WorkingDirectory = folder;
                shortcut.Save();
                if (!File.Exists(link)) throw new IOException("Не удалось создать ярлык на рабочем столе.");
            }
            MessageBox.Show(this, "Игра установлена. Запустите Brain Combat с рабочего стола.", Text);
            Close();
        }
        catch (Exception error)
        {
            MessageBox.Show(this, error.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }
}

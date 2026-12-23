# Lancia uno script del progetto con Blender usato come modulo Python (bpy), con l'estensione MPFB accesa.
#   python lancia-blender.py <script.py> [-- argomenti]
# Lo usano rifai-tutte.sh e gli strumenti di figure/, animali/, gente/…; Blender e MPFB li installa installa-blender.sh.
import bpy, sys, runpy, os
import addon_utils
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
script = os.path.abspath(sys.argv[1])
sys.argv = [script] + sys.argv[2:]
os.chdir(os.path.dirname(script))
runpy.run_path(script, run_name='__main__')
